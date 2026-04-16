import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantsService } from '../../tenants/tenants.service';
import { TenantContextService } from '../context/tenant-context.service';

type RequestWithTenant = Request & { tenant_id?: string };

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(
    private readonly tenantsService: TenantsService,
    private readonly tenantContextService: TenantContextService,
  ) {}

  async use(req: RequestWithTenant, _res: Response, next: NextFunction): Promise<void> {
    const hostname = this.readHostname(req);
    const tenantId = await this.tenantsService.resolveTenantIdByHost(hostname);
    if (!tenantId) {
      throw new NotFoundException('Tenant is not registered for this hostname');
    }

    req.tenant_id = tenantId;
    this.tenantContextService.run(tenantId, next);
  }

  private readHostname(req: Request): string {
    const forwardedHost = req.headers['x-forwarded-host'];
    const hostHeaderValue = Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost;
    const firstForwardedHost = hostHeaderValue?.split(',')[0]?.trim();

    const fallbackHost = req.headers.host;
    const host = firstForwardedHost || (Array.isArray(fallbackHost) ? fallbackHost[0] : fallbackHost);

    if (!host) {
      throw new NotFoundException('Host header is required');
    }

    return host;
  }
}
