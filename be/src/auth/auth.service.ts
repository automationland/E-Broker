import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import * as bcrypt from 'bcryptjs';
import { RedisService } from '../redis/redis.service';
import { UsersService } from '../users/users.service';
import { Role } from '../shared/enums/role.enum';
import { RedisKeys } from '../shared/constants/redis-keys.constant';
import { TokenPayload } from './interfaces/token-payload.interface';
import { SessionData } from './interfaces/session-data.interface';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  // ── Register ──────────────────────────────────────────────
  async register(dto: RegisterDto) {
    const user = await this.usersService.create(
      dto.email,
      dto.password,
      dto.fullName,
      Role.STUDENT,
    );
    const tokens = await this.generateTokens(user.id, user.email, user.role);
    return { user, tokens };
  }

  // ── Login ─────────────────────────────────────────────────
  async login(dto: LoginDto) {
    const user = await this.usersService.validateUser(dto.email, dto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const tokens = await this.generateTokens(user.id, user.email, user.role);
    return { user, tokens };
  }

  // ── Refresh (rotating) ────────────────────────────────────
  async refresh(refreshToken: string) {
    if (!(await this.redisService.isReady())) {
      throw new ServiceUnavailableException('Redis is not available');
    }
    const redis = this.redisService.getClient();

    // 1. Verify refresh token
    let payload: TokenPayload;
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('auth.jwtRefreshSecret'),
      }) as TokenPayload;
    } catch (err) {
      console.log('❌ JWT verify error:', (err as Error).message);
      throw new UnauthorizedException('Invalid refresh token');
    }

    // 2. Check if token is blacklisted
    const blacklisted = await redis.get(
      RedisKeys.blacklistRefresh(payload.jti),
    );
    if (blacklisted) {
      throw new UnauthorizedException('Refresh token has been revoked');
    }

    // 3. Check session
    const sessionRaw = await redis.get(RedisKeys.session(payload.sid));
    if (!sessionRaw) {
      throw new UnauthorizedException('Session not found or expired');
    }
    const session: SessionData = JSON.parse(sessionRaw);
    if (session.revoked) {
      throw new UnauthorizedException('Session has been revoked');
    }

    // 4. Verify refresh JTI hash matches session
    const isValid = await bcrypt.compare(payload.jti, session.refreshJtiHash);
    if (!isValid) {
      // Token reuse detected! Revoke the whole session for safety
      await (redis as any).set(
        RedisKeys.session(payload.sid),
        JSON.stringify({ ...session, revoked: true }),
        'EX',
        this.configService.get<number>('auth.jwtRefreshTtl')!,
      );
      throw new UnauthorizedException('Token reuse detected — session revoked');
    }

    // 5. Revoke old refresh token (rotation)
    await (redis as any).set(
      RedisKeys.blacklistRefresh(payload.jti),
      '1',
      'EX',
      this.configService.get<number>('auth.jwtRefreshTtl')!,
    );

    // 6. Issue new tokens + update session (keeping same sid)
    const newTokens = await this.generateTokens(
      payload.sub,
      payload.email,
      payload.role,
      payload.sid,
    );
    return { tokens: newTokens };
  }

  // ── Logout ────────────────────────────────────────────────
  async logout(accessTokenJti: string, refreshToken: string, sid: string) {
    if (!(await this.redisService.isReady())) {
      throw new ServiceUnavailableException('Redis is not available');
    }
    const redis = this.redisService.getClient();
    const accessTtl = this.configService.get<number>('auth.jwtAccessTtl');
    const refreshTtl = this.configService.get<number>('auth.jwtRefreshTtl');

    // Extract JTI from refresh token if it's the full string
    let refreshTokenJti = refreshToken;
    try {
      const payload = this.jwtService.decode(refreshToken) as TokenPayload;
      if (payload && payload.jti) {
        refreshTokenJti = payload.jti;
      }
    } catch {
      // Fallback to using the string as is if decoding fails
    }

    // Blacklist both tokens
    await (redis as any).set(
      RedisKeys.blacklistAccess(accessTokenJti),
      '1',
      'EX',
      accessTtl,
    );
    await (redis as any).set(
      RedisKeys.blacklistRefresh(refreshTokenJti),
      '1',
      'EX',
      refreshTtl,
    );

    // Invalidate session
    await (redis as any).set(
      RedisKeys.session(sid),
      JSON.stringify({ revoked: true } as SessionData),
      'EX',
      refreshTtl,
    );

    return { success: true };
  }

  // ── Get current user profile ──────────────────────────────
  async getMe(userId: string) {
    return this.usersService.findById(userId);
  }

  // ── Check if access token is valid (not blacklisted & session active) ──
  async isAccessTokenBlacklisted(jti: string, sid?: string): Promise<boolean> {
    if (!(await this.redisService.isReady())) {
      return false;
    }
    const redis = this.redisService.getClient();

    // 1. Check token blacklist
    const blacklisted = await redis.get(RedisKeys.blacklistAccess(jti));
    if (blacklisted) return true;

    // 2. Check session status if sid provided
    if (sid) {
      const sessionRaw = await redis.get(RedisKeys.session(sid));
      if (!sessionRaw) return true; // Session expired
      const session: SessionData = JSON.parse(sessionRaw);
      if (session.revoked) return true; // Session revoked
    }

    return false;
  }

  // ── Token generation helpers ──────────────────────────────
  private async generateTokens(
    userId: string,
    email: string,
    role: string,
    existingSid?: string,
  ) {
    const sid = existingSid || crypto.randomUUID();
    const accessJti = crypto.randomUUID();
    const refreshJti = crypto.randomUUID();

    const accessPayload: TokenPayload = {
      sub: userId,
      email,
      role,
      jti: accessJti,
      sid,
    };
    const refreshPayload: TokenPayload = {
      sub: userId,
      email,
      role,
      jti: refreshJti,
      sid,
    };

    const accessTtl = this.configService.get<number>('auth.jwtAccessTtl')!;
    const refreshTtl = this.configService.get<number>('auth.jwtRefreshTtl')!;

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: this.configService.get<string>('auth.jwtAccessSecret')!,
        expiresIn: accessTtl,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.configService.get<string>('auth.jwtRefreshSecret')!,
        expiresIn: refreshTtl,
      }),
    ]);

    // Store session in Redis
    const redis = this.redisService.getClient();
    if (!(await this.redisService.isReady())) {
      throw new ServiceUnavailableException('Redis is not available');
    }

    const refreshJtiHash = await bcrypt.hash(refreshJti, 10);
    const session: SessionData = {
      userId,
      role,
      refreshJtiHash,
      expiresAt: Date.now() + refreshTtl * 1000,
      revoked: false,
    };

    await (redis as any).set(
      RedisKeys.session(sid),
      JSON.stringify(session),
      'EX',
      refreshTtl,
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: accessTtl,
    };
  }
}
