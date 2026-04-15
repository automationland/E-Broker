export const RedisKeys = {
  session: (sid: string) => `session:${sid}`,
  blacklistAccess: (jti: string) => `blacklist:access:${jti}`,
  blacklistRefresh: (jti: string) => `blacklist:refresh:${jti}`,
};
