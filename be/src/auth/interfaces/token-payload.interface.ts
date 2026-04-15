export interface TokenPayload {
  sub: string; // userId
  email: string;
  role: string;
  jti: string; // JWT ID (unique per token)
  sid: string; // session ID
}
