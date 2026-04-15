"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisKeys = void 0;
exports.RedisKeys = {
    session: (sid) => `session:${sid}`,
    blacklistAccess: (jti) => `blacklist:access:${jti}`,
    blacklistRefresh: (jti) => `blacklist:refresh:${jti}`,
};
//# sourceMappingURL=redis-keys.constant.js.map