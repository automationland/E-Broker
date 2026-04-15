import { Injectable } from '@nestjs/common';
import {
  IScoringEngine,
  ScoringResult,
} from '../interfaces/scoring-engine.interface';
import { GameType } from '../constants/game-type.enum';

interface MatchPair {
  left: string;
  right: string;
}

/**
 * Match Scoring Engine (Ghép cặp)
 *
 * REQ: Kéo item cột trái thả vào item tương ứng cột phải.
 *      Điểm = Cộng dồn theo số cặp đúng.
 *      Score = (matchedPairs / totalPairs) * 100
 */
@Injectable()
export class MatchScoringEngine implements IScoringEngine {
  readonly gameType = GameType.MATCH;

  calculate(answers: MatchPair[], correctAnswer: MatchPair[]): ScoringResult {
    const total = correctAnswer.length;

    if (total === 0) {
      return { score: 0, metadata: { matchedPairs: 0, total: 0 } };
    }

    // Build a Set of normalized correct pairs for O(1) lookup
    const correctSet = new Set(
      correctAnswer.map(
        (p) =>
          `${p.left.trim().toLowerCase()}::${p.right.trim().toLowerCase()}`,
      ),
    );

    let matchedPairs = 0;
    for (const pair of answers) {
      const key = `${pair.left.trim().toLowerCase()}::${pair.right.trim().toLowerCase()}`;
      if (correctSet.has(key)) {
        matchedPairs++;
      }
    }

    const score = Math.round((matchedPairs / total) * 100);
    return {
      score,
      metadata: { matchedPairs, total },
    };
  }
}
