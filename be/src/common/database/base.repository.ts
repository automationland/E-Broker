import { TenantContextService } from '../context/tenant-context.service';
import type { ITenantAware } from '../../shared/interfaces/tenant-aware.interface';

export abstract class BaseRepository {
  constructor(protected readonly tenantContextService: TenantContextService) {}

  protected getCurrentTenantId(): string {
    const tenantId = this.tenantContextService.getTenantId();
    if (!tenantId) {
      throw new Error('Tenant context is missing tenant_id');
    }
    return tenantId;
  }

  protected applyCurrentTenant<T extends ITenantAware>(data: Omit<T, 'tenant_id'>): T {
    return {
      ...data,
      tenant_id: this.getCurrentTenantId(),
    } as T;
  }

  protected isInCurrentTenant(data: ITenantAware): boolean {
    return data.tenant_id === this.getCurrentTenantId();
  }
}
