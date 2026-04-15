import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Slide, SlideDocument } from '../slides/schemas/slide.schema';
import { GameResult, GameResultDocument } from './schemas/game-result.schema';
import {
  GameSession,
  GameSessionDocument,
} from './schemas/game-session.schema';
import { GameEngineRegistry } from './engines/game-engine.registry';
import { SubmitGameDto } from './dto/submit-game.dto';
import { SubmitGameResponseDto } from './dto/submit-game-response.dto';
import { ErrorCode } from '../../shared/constants/error-code.enum';
import { GAME_DEFAULTS } from './constants/game-type.enum';

@Injectable()
export class GamesService {
  constructor(
    @InjectModel(Slide.name) private slideModel: Model<SlideDocument>,
    @InjectModel(GameResult.name)
    private gameResultModel: Model<GameResultDocument>,
    @InjectModel(GameSession.name)
    private gameSessionModel: Model<GameSessionDocument>,
    private readonly engineRegistry: GameEngineRegistry,
  ) {}

  /**
   * Nhận kết quả game từ client, tính điểm, lưu Game_Results.
   *
   * Luồng xử lý:
   * 1. Load Slide → validate type === 'game' && gameConfig tồn tại
   * 2. Anti-cheat: check maxAttempts
   * 3. Anti-cheat: check timeLimit
   * 4. Resolve engine → calculate score
   * 5. Apply passingScore → determine pass/fail
   * 6. Upsert GameResult (ghi đè kết quả cũ theo REQ)
   * 7. Upsert GameSession (status → 'complete')
   * 8. Return response
   */
  async submitGame(dto: SubmitGameDto): Promise<SubmitGameResponseDto> {
    const { userId, slideId, answers, duration } = dto;

    // 1. Load Slide & validate
    const slide = await this.slideModel.findById(slideId).exec();
    if (!slide) {
      throw new NotFoundException(ErrorCode.SLIDE_NOT_FOUND);
    }

    if (slide.type !== 'game') {
      throw new BadRequestException(ErrorCode.GAME_INVALID_SLIDE_TYPE);
    }

    const gameConfig = slide.gameConfig;
    if (!gameConfig || !gameConfig.gameType) {
      throw new BadRequestException(ErrorCode.GAME_NO_CONFIG);
    }

    const gameType = gameConfig.gameType;
    const passingScore = gameConfig.passingScore ?? GAME_DEFAULTS.PASSING_SCORE;
    const maxAttempts = gameConfig.maxAttempts ?? GAME_DEFAULTS.MAX_ATTEMPTS;
    const timeLimit = gameConfig.timeLimit;

    // ── 2. Anti-cheat: check max attempts ─────────────────────────────
    const userObjId = new Types.ObjectId(userId);
    const slideObjId = new Types.ObjectId(slideId);
    const resultFilter = { userId: userObjId, slideId: slideObjId };

    const currentAttemptCount = await this.gameResultModel
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      .countDocuments(resultFilter as any)
      .exec();

    if (currentAttemptCount >= maxAttempts) {
      throw new BadRequestException(ErrorCode.GAME_MAX_ATTEMPTS_REACHED);
    }

    // ── 3. Anti-cheat: check time limit ───────────────────────────────
    if (timeLimit && duration > timeLimit) {
      throw new BadRequestException(ErrorCode.GAME_TIME_EXCEEDED);
    }

    // ── 4. Resolve engine & calculate score ────────────────────────────
    const engine = this.engineRegistry.getEngine(gameType);
    const scoringResult = engine.calculate(
      answers,
      gameConfig.correctAnswer,
      gameConfig.data,
    );

    // ── 5. Determine pass/fail from passingScore ──────────────────────
    const status: 'pass' | 'fail' =
      scoringResult.score >= passingScore ? 'pass' : 'fail';

    const attempt = currentAttemptCount + 1;

    // ── 6. Upsert GameResult (ghi đè kết quả cũ) ─────────────────────
    await this.gameResultModel
      .findOneAndUpdate(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        resultFilter as any,
        {
          $set: {
            gameType,
            score: scoringResult.score,
            duration,
            status,
            attempt,
          },
        },
        { upsert: true, new: true },
      )
      .exec();

    // ── 7. Upsert GameSession → complete ──────────────────────────────
    const sessionFilter = { userId: userObjId, slideId: slideObjId };
    await this.gameSessionModel
      .findOneAndUpdate(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        sessionFilter as any,
        {
          $set: {
            gameType,
            status: 'complete',
            completedAt: new Date(),
            duration,
            score: scoringResult.score,
            metadata: scoringResult.metadata,
            attempt,
          },
          $setOnInsert: {
            startedAt: new Date(),
          },
        },
        { upsert: true, new: true },
      )
      .exec();

    // ── 8. Return response ────────────────────────────────────────────
    return {
      score: scoringResult.score,
      status,
      attempt,
      duration,
      metadata: scoringResult.metadata,
    };
  }
}
