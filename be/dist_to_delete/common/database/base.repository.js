"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseRepository = void 0;
class BaseRepository {
    tenantContextService;
    constructor(tenantContextService) {
        this.tenantContextService = tenantContextService;
    }
    getCurrentTenantId() {
        const tenantId = this.tenantContextService.getTenantId();
        if (!tenantId) {
            throw new Error('Tenant context is missing tenant_id');
        }
        return tenantId;
    }
    applyCurrentTenant(data) {
        return {
            ...data,
            tenant_id: this.getCurrentTenantId(),
        };
    }
    isInCurrentTenant(data) {
        return data.tenant_id === this.getCurrentTenantId();
    }
}
exports.BaseRepository = BaseRepository;
//# sourceMappingURL=base.repository.js.map