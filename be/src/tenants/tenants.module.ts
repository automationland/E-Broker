import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TenantContextService } from '../common/context/tenant-context.service';
import { TenantMiddleware } from '../common/middleware/tenant.middleware';
import { TenantSettingsService } from './tenant-settings.service';
import { TenantsService } from './tenants.service';

@Module({
  imports: [ConfigModule],
  providers: [
    TenantsService,
    TenantSettingsService,
    TenantContextService,
    TenantMiddleware,
  ],
  exports: [
    TenantsService,
    TenantSettingsService,
    TenantContextService,
    TenantMiddleware,
  ],
})
export class TenantsModule {}
