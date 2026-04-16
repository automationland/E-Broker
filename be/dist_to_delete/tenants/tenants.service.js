"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var TenantsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let TenantsService = TenantsService_1 = class TenantsService {
    configService;
    logger = new common_1.Logger(TenantsService_1.name);
    constructor(configService) {
        this.configService = configService;
    }
    async resolveTenantIdByHost(hostname) {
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
    async existsByTenantId(tenantId) {
        const normalized = tenantId.trim().toLowerCase();
        if (!normalized) {
            return false;
        }
        const rows = await this.queryTenantsByOrFilter([
            `id.eq.${encodeURIComponent(normalized)}`,
            `subdomain.eq.${encodeURIComponent(normalized)}`,
        ].join(','), 'id', 1);
        return rows.length > 0;
    }
    async existsByDomain(domain) {
        const normalized = this.normalizeHost(domain);
        if (!normalized) {
            return false;
        }
        const rows = await this.queryTenantsByOrFilter(`custom_domain.eq.${encodeURIComponent(normalized)}`, 'id', 1);
        return rows.length > 0;
    }
    async getTenantRawSettings(tenantId) {
        const normalized = tenantId.trim().toLowerCase();
        if (!normalized) {
            return null;
        }
        const rows = await this.queryTenantsByOrFilter([
            `id.eq.${encodeURIComponent(normalized)}`,
            `subdomain.eq.${encodeURIComponent(normalized)}`,
            `custom_domain.eq.${encodeURIComponent(normalized)}`,
        ].join(','), 'settings', 1);
        const tenantSettings = rows[0]?.settings;
        if (!tenantSettings || typeof tenantSettings !== 'object') {
            return null;
        }
        return tenantSettings;
    }
    async queryTenantsByOrFilter(orFilter, select = 'id,subdomain,custom_domain', limit = 10) {
        const url = this.configService.get('supabase.url') ?? '';
        const serviceRoleKey = this.configService.get('supabase.serviceRoleKey') ?? '';
        if (!url || !serviceRoleKey) {
            this.logger.error('Supabase URL/SERVICE_ROLE_KEY is missing; tenant resolution cannot run.');
            throw new common_1.InternalServerErrorException('Tenant resolver is not configured');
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
            throw new common_1.InternalServerErrorException('Failed to resolve tenant');
        }
        return (await response.json());
    }
    normalizeHost(hostname) {
        return hostname
            .trim()
            .toLowerCase()
            .replace(/:\d+$/, '')
            .replace(/\.$/, '');
    }
    extractSubdomain(hostname) {
        const parts = hostname.split('.').filter(Boolean);
        if (parts.length < 3) {
            return null;
        }
        return parts.slice(0, -2).join('.');
    }
};
exports.TenantsService = TenantsService;
exports.TenantsService = TenantsService = TenantsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], TenantsService);
//# sourceMappingURL=tenants.service.js.map