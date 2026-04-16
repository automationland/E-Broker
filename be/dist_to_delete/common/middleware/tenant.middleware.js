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
exports.TenantMiddleware = void 0;
const common_1 = require("@nestjs/common");
const tenants_service_1 = require("../../tenants/tenants.service");
const tenant_context_service_1 = require("../context/tenant-context.service");
let TenantMiddleware = class TenantMiddleware {
    tenantsService;
    tenantContextService;
    constructor(tenantsService, tenantContextService) {
        this.tenantsService = tenantsService;
        this.tenantContextService = tenantContextService;
    }
    async use(req, _res, next) {
        const hostname = this.readHostname(req);
        const tenantId = await this.tenantsService.resolveTenantIdByHost(hostname);
        if (!tenantId) {
            throw new common_1.NotFoundException('Tenant is not registered for this hostname');
        }
        req.tenant_id = tenantId;
        this.tenantContextService.run(tenantId, next);
    }
    readHostname(req) {
        const forwardedHost = req.headers['x-forwarded-host'];
        const hostHeaderValue = Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost;
        const firstForwardedHost = hostHeaderValue?.split(',')[0]?.trim();
        const fallbackHost = req.headers.host;
        const host = firstForwardedHost || (Array.isArray(fallbackHost) ? fallbackHost[0] : fallbackHost);
        if (!host) {
            throw new common_1.NotFoundException('Host header is required');
        }
        return host;
    }
};
exports.TenantMiddleware = TenantMiddleware;
exports.TenantMiddleware = TenantMiddleware = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenants_service_1.TenantsService,
        tenant_context_service_1.TenantContextService])
], TenantMiddleware);
//# sourceMappingURL=tenant.middleware.js.map