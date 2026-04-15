import { registerAs } from '@nestjs/config';

/**
 * Parse JWT TTL string from env (e.g. "15m", "7d", "1h") to seconds.
 * Supports: s (seconds), m (minutes), h (hours), d (days)
 */
function parseTtl(value: string): number {
  const match = value.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) {
    const num = parseInt(value, 10);
    if (!isNaN(num)) return num; // already seconds
    throw new Error(`Invalid JWT TTL format: "${value}". Expected format like "15m", "7d", or a number in seconds.`);
  }
  const [, amount, unit] = match;
  const n = parseInt(amount, 10);
  switch (unit.toLowerCase()) {
    case 's': return n;
    case 'm': return n * 60;
    case 'h': return n * 60 * 60;
    case 'd': return n * 60 * 60 * 24;
    default: return n;
  }
}

export interface AuthConfig {
  jwtAccessSecret: string;
  jwtRefreshSecret: string;
  jwtAccessTtl: number; // seconds (parsed)
  jwtRefreshTtl: number; // seconds (parsed)
  redisUrl: string;
  nodeEnv: string;
}

export function getAuthDefaultConfig(): AuthConfig {
  return {
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'access-secret-dev',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'refresh-secret-dev',
    jwtAccessTtl: parseTtl(process.env.JWT_ACCESS_EXPIRES_IN || '15m'),
    jwtRefreshTtl: parseTtl(process.env.JWT_REFRESH_EXPIRES_IN || '7d'),
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    nodeEnv: process.env.NODE_ENV || 'development',
  };
}

export default registerAs('auth', (): AuthConfig => getAuthDefaultConfig());
