"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const crypto = __importStar(require("crypto"));
const bcrypt = __importStar(require("bcryptjs"));
const redis_service_1 = require("../redis/redis.service");
const users_service_1 = require("../users/users.service");
const role_enum_1 = require("../shared/enums/role.enum");
const redis_keys_constant_1 = require("../shared/constants/redis-keys.constant");
let AuthService = class AuthService {
    usersService;
    jwtService;
    redisService;
    configService;
    constructor(usersService, jwtService, redisService, configService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.redisService = redisService;
        this.configService = configService;
    }
    async register(dto) {
        const user = await this.usersService.create(dto.email, dto.password, dto.fullName, role_enum_1.Role.STUDENT);
        const tokens = await this.generateTokens(user.id, user.email, user.role);
        return { user, tokens };
    }
    async login(dto) {
        const user = await this.usersService.validateUser(dto.email, dto.password);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const tokens = await this.generateTokens(user.id, user.email, user.role);
        return { user, tokens };
    }
    async refresh(refreshToken) {
        if (!(await this.redisService.isReady())) {
            throw new common_1.ServiceUnavailableException('Redis is not available');
        }
        const redis = this.redisService.getClient();
        let payload;
        try {
            payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get('auth.jwtRefreshSecret'),
            });
        }
        catch (err) {
            console.log('❌ JWT verify error:', err.message);
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const blacklisted = await redis.get(redis_keys_constant_1.RedisKeys.blacklistRefresh(payload.jti));
        if (blacklisted) {
            throw new common_1.UnauthorizedException('Refresh token has been revoked');
        }
        const sessionRaw = await redis.get(redis_keys_constant_1.RedisKeys.session(payload.sid));
        if (!sessionRaw) {
            throw new common_1.UnauthorizedException('Session not found or expired');
        }
        const session = JSON.parse(sessionRaw);
        if (session.revoked) {
            throw new common_1.UnauthorizedException('Session has been revoked');
        }
        const isValid = await bcrypt.compare(payload.jti, session.refreshJtiHash);
        if (!isValid) {
            await redis.set(redis_keys_constant_1.RedisKeys.session(payload.sid), JSON.stringify({ ...session, revoked: true }), 'EX', this.configService.get('auth.jwtRefreshTtl'));
            throw new common_1.UnauthorizedException('Token reuse detected — session revoked');
        }
        await redis.set(redis_keys_constant_1.RedisKeys.blacklistRefresh(payload.jti), '1', 'EX', this.configService.get('auth.jwtRefreshTtl'));
        const newTokens = await this.generateTokens(payload.sub, payload.email, payload.role, payload.sid);
        return { tokens: newTokens };
    }
    async logout(accessTokenJti, refreshToken, sid) {
        if (!(await this.redisService.isReady())) {
            throw new common_1.ServiceUnavailableException('Redis is not available');
        }
        const redis = this.redisService.getClient();
        const accessTtl = this.configService.get('auth.jwtAccessTtl');
        const refreshTtl = this.configService.get('auth.jwtRefreshTtl');
        let refreshTokenJti = refreshToken;
        try {
            const payload = this.jwtService.decode(refreshToken);
            if (payload && payload.jti) {
                refreshTokenJti = payload.jti;
            }
        }
        catch {
        }
        await redis.set(redis_keys_constant_1.RedisKeys.blacklistAccess(accessTokenJti), '1', 'EX', accessTtl);
        await redis.set(redis_keys_constant_1.RedisKeys.blacklistRefresh(refreshTokenJti), '1', 'EX', refreshTtl);
        await redis.set(redis_keys_constant_1.RedisKeys.session(sid), JSON.stringify({ revoked: true }), 'EX', refreshTtl);
        return { success: true };
    }
    async getMe(userId) {
        return this.usersService.findById(userId);
    }
    async isAccessTokenBlacklisted(jti, sid) {
        if (!(await this.redisService.isReady())) {
            return false;
        }
        const redis = this.redisService.getClient();
        const blacklisted = await redis.get(redis_keys_constant_1.RedisKeys.blacklistAccess(jti));
        if (blacklisted)
            return true;
        if (sid) {
            const sessionRaw = await redis.get(redis_keys_constant_1.RedisKeys.session(sid));
            if (!sessionRaw)
                return true;
            const session = JSON.parse(sessionRaw);
            if (session.revoked)
                return true;
        }
        return false;
    }
    async generateTokens(userId, email, role, existingSid) {
        const sid = existingSid || crypto.randomUUID();
        const accessJti = crypto.randomUUID();
        const refreshJti = crypto.randomUUID();
        const accessPayload = {
            sub: userId,
            email,
            role,
            jti: accessJti,
            sid,
        };
        const refreshPayload = {
            sub: userId,
            email,
            role,
            jti: refreshJti,
            sid,
        };
        const accessTtl = this.configService.get('auth.jwtAccessTtl');
        const refreshTtl = this.configService.get('auth.jwtRefreshTtl');
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(accessPayload, {
                secret: this.configService.get('auth.jwtAccessSecret'),
                expiresIn: accessTtl,
            }),
            this.jwtService.signAsync(refreshPayload, {
                secret: this.configService.get('auth.jwtRefreshSecret'),
                expiresIn: refreshTtl,
            }),
        ]);
        const redis = this.redisService.getClient();
        if (!(await this.redisService.isReady())) {
            throw new common_1.ServiceUnavailableException('Redis is not available');
        }
        const refreshJtiHash = await bcrypt.hash(refreshJti, 10);
        const session = {
            userId,
            role,
            refreshJtiHash,
            expiresAt: Date.now() + refreshTtl * 1000,
            revoked: false,
        };
        await redis.set(redis_keys_constant_1.RedisKeys.session(sid), JSON.stringify(session), 'EX', refreshTtl);
        return {
            accessToken,
            refreshToken,
            expiresIn: accessTtl,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        redis_service_1.RedisService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map