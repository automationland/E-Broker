"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DATABASE_DEFAULT_CONFIG = void 0;
const config_1 = require("@nestjs/config");
exports.DATABASE_DEFAULT_CONFIG = {
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/e-broker',
};
exports.default = (0, config_1.registerAs)('database', () => exports.DATABASE_DEFAULT_CONFIG);
//# sourceMappingURL=database.config.js.map