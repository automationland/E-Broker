export interface SessionData {
    userId: string;
    role: string;
    refreshJtiHash: string;
    expiresAt: number;
    revoked: boolean;
}
