export interface SupabaseConfig {
    url: string;
    anonKey: string;
    serviceRoleKey: string;
    storageBucket: string;
}
export declare const SUPABASE_DEFAULT_CONFIG: SupabaseConfig;
declare const _default: (() => SupabaseConfig) & import("@nestjs/config").ConfigFactoryKeyHost<SupabaseConfig>;
export default _default;
