import { Injectable } from '@nestjs/common';
import {
  IScoringEngine,
  ScoringResult,
} from '../interfaces/scoring-engine.interface';
import { GameType } from '../constants/game-type.enum';

/**
 * Quiz Scoring Engine (MCQ / MSQ)
 *
 * REQ: Điểm = (Số câu đúng / Tổng câu) * 100
 * So khớp theo thứ tự index, case-insensitive + trim.
 */
@Injectable()
export class QuizScoringEngine implements IScoringEngine {
  readonly gameType = GameType.QUIZ;

  calculate(answers: string[], correctAnswer: string[]): ScoringResult {
    const total = correctAnswer.length;

    if (total === 0) {
      return { score: 0, metadata: { correctCount: 0, total: 0 } };
    }

    let correctCount = 0;
    for (let i = 0; i < total; i++) {
      const userAns = (answers[i] ?? '').trim().toLowerCase();
      const correctAns = (correctAnswer[i] ?? '').trim().toLowerCase();
      if (userAns === correctAns) {
        correctCount++;
      }
    }

    const score = Math.round((correctCount / total) * 100);
    return {
      score,
      metadata: { correctCount, total },
    };
  }
}
