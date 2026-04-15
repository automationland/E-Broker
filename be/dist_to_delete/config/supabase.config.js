"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUPABASE_DEFAULT_CONFIG = void 0;
const config_1 = require("@nestjs/config");
exports.SUPABASE_DEFAULT_CONFIG = {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    storageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'courses',
};
exports.default = (0, config_1.registerAs)('supabase', () => exports.SUPABASE_DEFAULT_CONFIG);
//# sourceMappingURL=supabase.config.js.map