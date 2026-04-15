import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GamesService } from './games.service';
import { GamesController } from './games.controller';
import { GameResult, GameResultSchema } from './schemas/game-result.schema';
import { GameSession, GameSessionSchema } from './schemas/game-session.schema';
import { Slide, SlideSchema } from '../slides/schemas/slide.schema';
import { QuizScoringEngine } from './engines/quiz-scoring.engine';
import { MatchScoringEngine } from './engines/match-scoring.engine';
import { GameEngineRegistry } from './engines/game-engine.registry';
import {
  IScoringEngine,
  SCORING_ENGINES,
} from './interfaces/scoring-engine.interface';

/**
 * Để thêm game mới:
 * 1. Tạo XxxScoringEngine implements IScoringEngine
 * 2. Thêm vào mảng scoringEngines bên dưới
 * 3. Done — không cần sửa Service hay Registry
 */
const scoringEngines = [QuizScoringEngine, MatchScoringEngine];

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GameResult.name, schema: GameResultSchema },
      { name: GameSession.name, schema: GameSessionSchema },
      { name: Slide.name, schema: SlideSchema },
    ]),
  ],
  controllers: [GamesController],
  providers: [
    // Đăng ký từng engine riêng lẻ để NestJS DI quản lý
    ...scoringEngines,
    // Inject tất cả engines vào một mảng cho Registry
    {
      provide: SCORING_ENGINES,
      useFactory: (...engines: IScoringEngine[]) => engines,
      inject: scoringEngines,
    },
    GameEngineRegistry,
    GamesService,
  ],
  exports: [MongooseModule, GamesService],
})
export class GamesModule {}
