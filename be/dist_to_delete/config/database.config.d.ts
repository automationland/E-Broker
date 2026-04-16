export interface DatabaseConfig {
    mongoUri: string;
}
export declare const DATABASE_DEFAULT_CONFIG: DatabaseConfig;
declare const _default: (() => DatabaseConfig) & import("@nestjs/config").ConfigFactoryKeyHost<DatabaseConfig>;
export default _default;
