import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './cache/redis.module';
import { FirebaseModule } from './firebase/firebase.module';

@Module({
  imports: [DatabaseModule, RedisModule, FirebaseModule],
})
export class CoreModule {}
