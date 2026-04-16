import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TenantSettingsOverride } from '../shared/interfaces/tenant-settings.interface';

@Injectable()
export class TenantsService {
  private readonly logger = new Logger(TenantsService.name);

  constructor(private readonly configService: ConfigService) {}

  async resolveTenantIdByHost(hostname: string): Promise<string | null> {
    const normalizedHost = this.normalizeHost(hostname);
    if (!normalizedHost) {
      return null;
    }

    const subdomainCandidate = this.extractSubdomain(normalizedHost);

    const filters = [`custom_domain.eq.${encodeURIComponent(normalizedHost)}`];
    if (subdomainCandidate) {
      filters.push(`subdomain.eq.${encodeURIComponent(subdomainCandidate)}`);
    }

    const rows = await this.queryTenantsByOrFilter(filters.join(','));
    if (!rows.length) {
      return null;
    }

    const exactDomainMatch = rows.find((row) => row.custom_domain?.toLowerCase() === normalizedHost);
    if (exactDomainMatch) {
      return exactDomainMatch.id;
    }

    const exactSubdomainMatch = rows.find((row) => row.subdomain?.toLowerCase() === subdomainCandidate);
    if (exactSubdomainMatch) {
      return exactSubdomainMatch.id;
    }

    return null;
  }

  async existsByTenantId(tenantId: string): Promise<boolean> {
    const normalized = tenantId.trim().toLowerCase();
    if (!normalized) {
      return false;
    }

    const rows = await this.queryTenantsByOrFilter(
      [
        `id.eq.${encodeURIComponent(normalized)}`,
        `subdomain.eq.${encodeURIComponent(normalized)}`,
      ].join(','),
      'id',
      1,
    );

    return rows.length > 0;
  }

  async existsByDomain(domain: string): Promise<boolean> {
    const normalized = this.normalizeHost(domain);
    if (!normalized) {
      return false;
    }

    const rows = await this.queryTenantsByOrFilter(
      `custom_domain.eq.${encodeURIComponent(normalized)}`,
      'id',
      1,
    );

    return rows.length > 0;
  }

  async getTenantRawSettings(tenantId: string): Promise<TenantSettingsOverride | null> {
    const normalized = tenantId.trim().toLowerCase();
    if (!normalized) {
      return null;
    }

    const rows = await this.queryTenantsByOrFilter(
      [
        `id.eq.${encodeURIComponent(normalized)}`,
        `subdomain.eq.${encodeURIComponent(normalized)}`,
        `custom_domain.eq.${encodeURIComponent(normalized)}`,
      ].join(','),
      'settings',
      1,
    );

    const tenantSettings = rows[0]?.settings;
    if (!tenantSettings || typeof tenantSettings !== 'object') {
      return null;
    }

    return tenantSettings as TenantSettingsOverride;
  }

  private async queryTenantsByOrFilter(
    orFilter: string,
    select = 'id,subdomain,custom_domain',
    limit = 10,
  ): Promise<TenantRow[]> {
    const url = this.configService.get<string>('supabase.url') ?? '';
    const serviceRoleKey = this.configService.get<string>('supabase.serviceRoleKey') ?? '';

    if (!url || !serviceRoleKey) {
      this.logger.error('Supabase URL/SERVICE_ROLE_KEY is missing; tenant resolution cannot run.');
      throw new InternalServerErrorException('Tenant resolver is not configured');
    }

    const endpoint = `${url.replace(/\/+$/, '')}/rest/v1/tenants?select=${select}&or=(${orFilter})&limit=${limit}`;

    const response = await fetch(endpoint, {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error(`Tenant lookup failed: ${response.status} ${errorText}`);
      throw new InternalServerErrorException('Failed to resolve tenant');
    }

    return (await response.json()) as TenantRow[];
  }

  private normalizeHost(hostname: string): string {
    return hostname
      .trim()
      .toLowerCase()
      .replace(/:\d+$/, '')
      .replace(/\.$/, '');
  }

  private extractSubdomain(hostname: string): string | null {
    const parts = hostname.split('.').filter(Boolean);
    if (parts.length < 3) {
      return null;
    }
    return parts.slice(0, -2).join('.');
  }
}

type TenantRow = {
  id: string;
  subdomain: string | null;
  custom_domain: string | null;
  settings?: unknown;
};
