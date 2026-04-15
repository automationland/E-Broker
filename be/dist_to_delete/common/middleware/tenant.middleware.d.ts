import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantsService } from '../../tenants/tenants.service';
import { TenantContextService } from '../context/tenant-context.service';
type RequestWithTenant = Request & {
    tenant_id?: string;
};
export declare class TenantMiddleware implements NestMiddleware {
    private readonly tenantsService;
    private readonly tenantContextService;
    constructor(tenantsService: TenantsService, tenantContextService: TenantContextService);
    use(req: RequestWithTenant, _res: Response, next: NextFunction): Promise<void>;
    private readHostname;
}
export {};
