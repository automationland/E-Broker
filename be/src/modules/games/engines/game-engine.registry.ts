import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import {
  IScoringEngine,
  SCORING_ENGINES,
} from '../interfaces/scoring-engine.interface';

/**
 * Registry tự động thu thập tất cả scoring engines qua NestJS DI.
 *
 * Thêm game mới chỉ cần:
 * 1. Tạo class implement IScoringEngine + @Injectable()
 * 2. Thêm vào SCORING_ENGINES provider trong GamesModule
 *
 * Không cần sửa bất kỳ logic nào trong Service hay Registry.
 */
@Injectable()
export class GameEngineRegistry {
  private readonly engines = new Map<string, IScoringEngine>();

  constructor(@Inject(SCORING_ENGINES) engines: IScoringEngine[]) {
    for (const engine of engines) {
      this.engines.set(engine.gameType, engine);
    }
  }

  /**
   * Lấy scoring engine theo loại game.
   * @throws BadRequestException nếu không tìm thấy engine.
   */
  getEngine(gameType: string): IScoringEngine {
    const engine = this.engines.get(gameType);
    if (!engine) {
      throw new BadRequestException(`Unsupported game type: ${gameType}`);
    }
    return engine;
  }

  /** Trả về danh sách các game type đã đăng ký */
  getSupportedTypes(): string[] {
    return Array.from(this.engines.keys());
  }
}
