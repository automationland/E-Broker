export interface AuthConfig {
    jwtAccessSecret: string;
    jwtRefreshSecret: string;
    jwtAccessTtl: number;
    jwtRefreshTtl: number;
    redisUrl: string;
    nodeEnv: string;
}
export declare const AUTH_DEFAULT_CONFIG: AuthConfig;
declare const _default: (() => AuthConfig) & import("@nestjs/config").ConfigFactoryKeyHost<AuthConfig>;
export default _default;
