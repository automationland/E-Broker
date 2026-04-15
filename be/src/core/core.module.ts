import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './cache/redis.module';
import { SupabaseModule } from './supabase/supabase.module';

@Module({
  imports: [DatabaseModule, RedisModule, SupabaseModule],
  exports: [DatabaseModule, RedisModule, SupabaseModule],
})
export class CoreModule {}
