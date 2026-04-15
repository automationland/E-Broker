"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantSettingsService = void 0;
const common_1 = require("@nestjs/common");
const auth_config_1 = require("../config/auth.config");
const database_config_1 = require("../config/database.config");
const supabase_config_1 = require("../config/supabase.config");
const tenants_service_1 = require("./tenants.service");
let TenantSettingsService = class TenantSettingsService {
    tenantsService;
    constructor(tenantsService) {
        this.tenantsService = tenantsService;
    }
    async getSettings(tenantId) {
        const rawSettings = await this.tenantsService.getTenantRawSettings(tenantId);
        return {
            max_attempts: rawSettings?.max_attempts,
            theme_color: rawSettings?.theme_color,
            auth: this.mergeSection(auth_config_1.AUTH_DEFAULT_CONFIG, rawSettings?.auth),
            database: this.mergeSection(database_config_1.DATABASE_DEFAULT_CONFIG, rawSettings?.database),
            supabase: this.mergeSection(supabase_config_1.SUPABASE_DEFAULT_CONFIG, rawSettings?.supabase),
        };
    }
    mergeSection(defaults, tenantOverrides) {
        if (!tenantOverrides) {
            return { ...defaults };
        }
        return {
            ...defaults,
            ...tenantOverrides,
        };
    }
};
exports.TenantSettingsService = TenantSettingsService;
exports.TenantSettingsService = TenantSettingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenants_service_1.TenantsService])
], TenantSettingsService);
//# sourceMappingURL=tenant-settings.service.js.map