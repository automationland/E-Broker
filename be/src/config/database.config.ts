import { registerAs } from '@nestjs/config';

export interface DatabaseConfig {
  mongoUri: string;
}

export function getDatabaseDefaultConfig(): DatabaseConfig {
  return {
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/e-broker',
  };
}

export default registerAs('database', (): DatabaseConfig => getDatabaseDefaultConfig());
