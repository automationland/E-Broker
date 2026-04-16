import { TenantContextService } from '../context/tenant-context.service';
import type { ITenantAware } from '../../shared/interfaces/tenant-aware.interface';
export declare abstract class BaseRepository {
    protected readonly tenantContextService: TenantContextService;
    constructor(tenantContextService: TenantContextService);
    protected getCurrentTenantId(): string;
    protected applyCurrentTenant<T extends ITenantAware>(data: Omit<T, 'tenant_id'>): T;
    protected isInCurrentTenant(data: ITenantAware): boolean;
}
