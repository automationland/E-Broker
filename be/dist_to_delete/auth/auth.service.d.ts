import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from '../redis/redis.service';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    private readonly redisService;
    private readonly configService;
    constructor(usersService: UsersService, jwtService: JwtService, redisService: RedisService, configService: ConfigService);
    register(dto: RegisterDto): Promise<{
        user: import("../shared/interfaces/user.interface").IUserResponse;
        tokens: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
    }>;
    login(dto: LoginDto): Promise<{
        user: import("../shared/interfaces/user.interface").IUserResponse;
        tokens: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
    }>;
    refresh(refreshToken: string): Promise<{
        tokens: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
    }>;
    logout(accessTokenJti: string, refreshToken: string, sid: string): Promise<{
        success: boolean;
    }>;
    getMe(userId: string): Promise<import("../shared/interfaces/user.interface").IUserResponse>;
    isAccessTokenBlacklisted(jti: string, sid?: string): Promise<boolean>;
    private generateTokens;
}
