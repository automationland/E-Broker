export interface TenantSettingsOverride {
    max_attempts?: number;
    theme_color?: string;
    auth?: Record<string, unknown>;
    database?: Record<string, unknown>;
    supabase?: Record<string, unknown>;
}
export interface TenantResolvedSettings {
    max_attempts?: number;
    theme_color?: string;
    auth: Record<string, unknown>;
    database: Record<string, unknown>;
    supabase: Record<string, unknown>;
}
