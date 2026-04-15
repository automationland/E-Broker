import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { TokenPayload } from '../interfaces/token-payload.interface';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(
  Strategy,
  'jwt-access',
) {
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('auth.jwtAccessSecret')!,
      passReqToCallback: false,
    });
  }

  async validate(payload: TokenPayload) {
    // Check if token or session is blacklisted/revoked
    const isInvalid = await this.authService.isAccessTokenBlacklisted(
      payload.jti,
      payload.sid,
    );
    if (isInvalid) {
      throw new UnauthorizedException(
        'Token has been revoked or session expired',
      );
    }

    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      jti: payload.jti,
      sid: payload.sid,
    };
  }
}
