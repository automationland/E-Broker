export declare class TenantContextService {
    private readonly storage;
    run<T>(tenantId: string | undefined, callback: () => T): T;
    getTenantId(): string | undefined;
}
