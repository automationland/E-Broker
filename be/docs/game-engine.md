# Game Engine

> Kiến trúc tính điểm tự động cho game — Strategy Pattern + Registry

---

## Tổng quan

Game Engine sử dụng **Strategy Pattern** để tính điểm. Mỗi loại game có một `ScoringEngine` riêng, được thu thập tự động qua NestJS DI.

```
POST /games/submit
       │
       ▼
  GamesController
       │
       ▼
  GamesService.submitGame()
       │
       ├── 1. Load Slide → validate type = "game"
       ├── 2. Anti-cheat checks
       ├── 3. GameEngineRegistry.getEngine(gameType)
       │       │
       │       ├── QuizScoringEngine
       │       ├── MatchScoringEngine
       │       └── ... (future engines)
       │
       ├── 4. Engine.calculate(answers, correctAnswer)
       ├── 5. Determine pass/fail (passingScore từ gameConfig)
       ├── 6. Upsert GameResult
       └── 7. Upsert GameSession
```

---

## Cấu trúc thư mục

```
src/modules/games/
├── constants/
│   └── game-type.enum.ts        # Enum 12 loại game + defaults
├── interfaces/
│   └── scoring-engine.interface.ts  # IScoringEngine contract + SCORING_ENGINES token
├── engines/
│   ├── game-engine.registry.ts  # Registry — auto-collect engines via DI
│   ├── quiz-scoring.engine.ts   # Quiz: (correct/total) * 100
│   └── match-scoring.engine.ts  # Match: (matchedPairs/total) * 100
├── dto/
│   ├── submit-game.dto.ts       # Input: userId, slideId, answers, duration
│   └── submit-game-response.dto.ts  # Output: score, status, attempt, duration, metadata
├── schemas/
│   ├── game-result.schema.ts    # Kết quả game (upsert)
│   └── game-session.schema.ts   # Session tracking (start → complete)
├── games.controller.ts          # POST /games/submit
├── games.service.ts             # Core logic
└── games.module.ts              # Wiring
```

---

## IScoringEngine Interface

```typescript
interface IScoringEngine {
  readonly gameType: string;
  calculate(answers: any, correctAnswer: any, gameData?: any): ScoringResult;
}

interface ScoringResult {
  score: number;                  // 0–100
  metadata?: Record<string, any>; // chi tiết (correctCount, matchedPairs, …)
}
```

> **Lưu ý**: `ScoringResult` chỉ chứa `score`, không chứa `status` (pass/fail). Việc xác định pass/fail do Service quyết định dựa trên `gameConfig.passingScore`.

---

## Scoring Engines hiện tại

### QuizScoringEngine

**File**: [`src/modules/games/engines/quiz-scoring.engine.ts`](../src/modules/games/engines/quiz-scoring.engine.ts)

| Input | Type | Mô tả |
|---|---|---|
| `answers` | `string[]` | Câu trả lời theo thứ tự |
| `correctAnswer` | `string[]` | Đáp án đúng theo thứ tự |

**Công thức**: `score = Math.round((correctCount / total) * 100)`

So khớp theo index, **case-insensitive** + trim.

**Metadata trả về**: `{ correctCount, total }`

---

### MatchScoringEngine

**File**: [`src/modules/games/engines/match-scoring.engine.ts`](../src/modules/games/engines/match-scoring.engine.ts)

| Input | Type | Mô tả |
|---|---|---|
| `answers` | `Array<{ left, right }>` | Các cặp user đã nối |
| `correctAnswer` | `Array<{ left, right }>` | Các cặp đúng |

**Công thức**: `score = Math.round((matchedPairs / totalPairs) * 100)`

Dùng `Set` để lookup O(1), **case-insensitive** + trim.

**Metadata trả về**: `{ matchedPairs, total }`

---

## Anti-cheat Logic

Được enforce trong `GamesService.submitGame()` trước khi tính điểm:

| Rule | Config | Default | Hành vi |
|---|---|---|---|
| Max attempts | `gameConfig.maxAttempts` | `3` | Throw `GAME_MAX_ATTEMPTS_REACHED` khi vượt quá |
| Time limit | `gameConfig.timeLimit` | `null` | Throw `GAME_TIME_EXCEEDED` khi `duration > timeLimit` |
| Passing score | `gameConfig.passingScore` | `70` | `score >= passingScore` → `pass`, ngược lại → `fail` |
| Reset game | — | — | Upsert `GameResult` theo `{ userId, slideId }` — ghi đè kết quả cũ |

---

## Error Codes

| Error Code | HTTP | Khi nào |
|---|---|---|
| `SLIDE_NOT_FOUND` | 404 | slideId không tồn tại |
| `GAME_INVALID_SLIDE_TYPE` | 400 | Slide không phải type `game` |
| `GAME_NO_CONFIG` | 400 | Slide thiếu `gameConfig` hoặc `gameType` |
| `GAME_MAX_ATTEMPTS_REACHED` | 400 | Đã hết lượt chơi |
| `GAME_TIME_EXCEEDED` | 400 | Thời gian chơi vượt giới hạn |
| `GAME_UNSUPPORTED_TYPE` | 400 | `gameType` chưa có engine |

---

## Thêm loại game mới

**3 bước duy nhất**, không cần sửa Service, Controller hay Registry:

### 1. Tạo engine

```typescript
// src/modules/games/engines/sequence-scoring.engine.ts
import { Injectable } from '@nestjs/common';
import { IScoringEngine, ScoringResult } from '../interfaces/scoring-engine.interface';
import { GameType } from '../constants/game-type.enum';

@Injectable()
export class SequenceScoringEngine implements IScoringEngine {
  readonly gameType = GameType.SEQUENCE;

  calculate(answers: string[], correctAnswer: string[]): ScoringResult {
    // Logic tính điểm...
    const isCorrect = JSON.stringify(answers) === JSON.stringify(correctAnswer);
    return {
      score: isCorrect ? 100 : 0,
      metadata: { isCorrect },
    };
  }
}
```

### 2. Đăng ký trong module

```typescript
// src/modules/games/games.module.ts
const scoringEngines = [
  QuizScoringEngine,
  MatchScoringEngine,
  SequenceScoringEngine,  // ← thêm dòng này
];
```

### 3. Done

Engine sẽ tự động được inject vào `GameEngineRegistry` và available cho `POST /games/submit`.

---

## 12 loại game (Roadmap)

| # | Game Type | Status | Scoring |
|---|---|---|---|
| 1 | `quiz` | ✅ Implemented | `(correct/total) * 100` |
| 2 | `match` | ✅ Implemented | `(matchedPairs/total) * 100` |
| 3 | `fill_blank` | ⬜ Planned | So khớp string |
| 4 | `sequence` | ⬜ Planned | 100% thứ tự đúng hoặc theo vị trí |
| 5 | `hotspot` | ⬜ Planned | Tọa độ click trong vùng quy định |
| 6 | `label_image` | ⬜ Planned | Mỗi nhãn đúng vị trí = điểm |
| 7 | `memory_flip` | ⬜ Planned | Số lần lật (càng ít càng cao) |
| 8 | `word_scramble` | ⬜ Planned | Đúng = 100, dùng hint = trừ điểm |
| 9 | `crossword` | ⬜ Planned | Mỗi từ đúng = điểm + bonus hoàn thành |
| 10 | `swipe` | ⬜ Planned | Accuracy + speed + streak bonus |
| 11 | `branching` | ⬜ Planned | Theo ending (Good/Normal/Bad) |
| 12 | `timed_sprint` | ⬜ Planned | Tổng điểm + bonus thời gian còn lại |
