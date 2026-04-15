import { registerAs } from '@nestjs/config';

export interface DatabaseConfig {
  mongoUri: string;
}
export default registerAs(
  'database',
  (): DatabaseConfig => ({
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/e-broker',
  }),
);
