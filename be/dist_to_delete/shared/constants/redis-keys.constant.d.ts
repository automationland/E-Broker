export declare const RedisKeys: {
    session: (sid: string) => string;
    blacklistAccess: (jti: string) => string;
    blacklistRefresh: (jti: string) => string;
};
