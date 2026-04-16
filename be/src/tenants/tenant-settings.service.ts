import { Injectable } from '@nestjs/common';
import { getAuthDefaultConfig } from '../config/auth.config';
import { getDatabaseDefaultConfig } from '../config/database.config';
import { getSupabaseDefaultConfig } from '../config/supabase.config';
import {
  TenantResolvedSettings,
} from '../shared/interfaces/tenant-settings.interface';
import { TenantsService } from './tenants.service';

@Injectable()
export class TenantSettingsService {
  constructor(private readonly tenantsService: TenantsService) {}

  async getSettings(tenantId: string): Promise<TenantResolvedSettings> {
    const rawSettings = await this.tenantsService.getTenantRawSettings(tenantId);

    return {
      max_attempts: rawSettings?.max_attempts,
      theme_color: rawSettings?.theme_color,
      auth: this.mergeSection(
        getAuthDefaultConfig() as unknown as Record<string, unknown>,
        rawSettings?.auth,
      ),
      database: this.mergeSection(
        getDatabaseDefaultConfig() as unknown as Record<string, unknown>,
        rawSettings?.database,
      ),
      supabase: this.mergeSection(
        getSupabaseDefaultConfig() as unknown as Record<string, unknown>,
        rawSettings?.supabase,
      ),
    };
  }

  private mergeSection(
    defaults: Record<string, unknown>,
    tenantOverrides?: Record<string, unknown>,
  ): Record<string, unknown> {
    if (!tenantOverrides) {
      return { ...defaults };
    }

    return {
      ...defaults,
      ...tenantOverrides,
    };
  }
}
