export interface SessionData {
  userId: string;
  role: string;
  refreshJtiHash: string;
  expiresAt: number; // timestamp
  revoked: boolean;
}
