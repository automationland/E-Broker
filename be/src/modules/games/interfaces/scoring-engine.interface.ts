/**
 * Kết quả tính điểm từ một scoring engine.
 */
export interface ScoringResult {
  /** Điểm từ 0–100 */
  score: number;
  /** Metadata bổ sung (correctCount, matchedPairs, …) */
  metadata?: Record<string, any>;
}

/**
 * Contract chung cho mọi scoring engine (Strategy Pattern).
 *
 * Để thêm loại game mới:
 * 1. Tạo class implement IScoringEngine
 * 2. Đánh dấu @Injectable()
 * 3. Thêm vào SCORING_ENGINES provider trong GamesModule
 */
export interface IScoringEngine {
  /** Loại game mà engine này xử lý */
  readonly gameType: string;

  /**
   * Tính điểm dựa trên câu trả lời và đáp án đúng.
   *
   * @param answers - câu trả lời từ client
   * @param correctAnswer - đáp án đúng từ gameConfig
   * @param gameData - dữ liệu config game (questions, options, pairs…)
   * @returns ScoringResult chứa score (0–100) và metadata
   */
  calculate(answers: any, correctAnswer: any, gameData?: any): ScoringResult;
}

/** Injection token cho mảng scoring engines */
export const SCORING_ENGINES = Symbol('SCORING_ENGINES');
