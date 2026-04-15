import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RedisModule } from './redis/redis.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import authConfig from './config/auth.config';
import databaseConfig from './config/database.config';
import supabaseConfig from './config/supabase.config';
import { CoreModule } from './core/core.module';
import { SharedModule } from './shared/shared.module';
import { CoursesModule } from './modules/courses/courses.module';
import { SlidesModule } from './modules/slides/slides.module';
import { GamesModule } from './modules/games/games.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { AiModule } from './modules/ai/ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [authConfig, databaseConfig, supabaseConfig],
    }),
    AuthModule,
    UsersModule,
    RedisModule,
    CoreModule,
    SharedModule,
    CoursesModule,
    SlidesModule,
    GamesModule,
    AnalyticsModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Global JWT auth guard — all routes require auth by default
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Global roles guard — @Roles decorator works on any route
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
