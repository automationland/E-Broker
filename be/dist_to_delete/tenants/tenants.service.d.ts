import { ConfigService } from '@nestjs/config';
import { TenantSettingsOverride } from '../shared/interfaces/tenant-settings.interface';
export declare class TenantsService {
    private readonly configService;
    private readonly logger;
    constructor(configService: ConfigService);
    resolveTenantIdByHost(hostname: string): Promise<string | null>;
    existsByTenantId(tenantId: string): Promise<boolean>;
    existsByDomain(domain: string): Promise<boolean>;
    getTenantRawSettings(tenantId: string): Promise<TenantSettingsOverride | null>;
    private queryTenantsByOrFilter;
    private normalizeHost;
    private extractSubdomain;
}
