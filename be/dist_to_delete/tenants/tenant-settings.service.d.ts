import { TenantResolvedSettings } from '../shared/interfaces/tenant-settings.interface';
import { TenantsService } from './tenants.service';
export declare class TenantSettingsService {
    private readonly tenantsService;
    constructor(tenantsService: TenantsService);
    getSettings(tenantId: string): Promise<TenantResolvedSettings>;
    private mergeSection;
}
