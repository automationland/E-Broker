# Database Schemas

> **Database**: MongoDB · **ODM**: Mongoose + `@nestjs/mongoose`

---

## Quan hệ tổng quát

```
Users ──────────────────────────────────────┐
  │                                          │
  │ (instructorId)                           │ (userId)
  ▼                                          ▼
Courses ──(courseId)──▶ Slides       UserProgress
                          │               GameResults
                          │ (slideId)
                          └──────────────▶ GameResults
```

---

## 1. Users

**File**: [`src/modules/users/schemas/user.schema.ts`](../src/modules/users/schemas/user.schema.ts)  
**Collection**: `users`

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | ✅ auto | |
| `tenantId` | ObjectId | — | Phân biệt khách hàng B2B |
| `email` | String | ✅ unique | Lowercase, trimmed |
| `passwordHash` | String | — | Không trả về (`select: false`) |
| `fullName` | String | ✅ | |
| `avatar` | String | — | URL ảnh đại diện |
| `role` | Enum | — | `SUPER_ADMIN` \| `TENANT_ADMIN` \| `INSTRUCTOR` \| `STUDENT` (default) |
| `isActive` | Boolean | — | `true` (default) |
| `refreshToken` | String | — | JWT refresh token (`select: false`) |
| `createdAt` | Date | auto | Mongoose timestamps |
| `updatedAt` | Date | auto | Mongoose timestamps |

**Indexes**: `email` (unique), `tenantId`

---

## 2. Courses

**File**: [`src/modules/courses/schemas/course.schema.ts`](../src/modules/courses/schemas/course.schema.ts)  
**Collection**: `courses`

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | ✅ auto | |
| `tenantId` | String | ✅ | ID khách hàng doanh nghiệp (index) |
| `title` | String | ✅ | Tên khóa học |
| `thumbnail` | String | — | URL ảnh bìa |
| `instructorId` | ObjectId → Users | ✅ | Giảng viên sở hữu khóa học |
| `config.themeColor` | String | — | Màu branding theo khóa học |
| `config.logo` | String | — | URL thay thế logo theo khóa học |
| `config.passScore` | Number | — | Điểm đạt (default: `70`) |
| `config.maxAttempts` | Number | — | Số lần làm lại game (default: `3`) |
| `config.isPublished` | Boolean | — | Công khai hay không (default: `false`) |

**Indexes**: `{ tenantId, config.isPublished }`, `instructorId`

---

## 3. Slides ⭐

**File**: [`src/modules/slides/schemas/slide.schema.ts`](../src/modules/slides/schemas/slide.schema.ts)  
**Collection**: `slides`

Đây là collection trung tâm. Mỗi slide là một document độc lập với nội dung hoàn toàn linh hoạt (JSON blob) để AI Builder có thể dump dữ liệu tự do.

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | ✅ auto | |
| `courseId` | ObjectId → Courses | ✅ | Thuộc khóa học nào |
| `order` | Number | ✅ | Thứ tự trong khóa học (default: `0`) |
| `type` | Enum | ✅ | `content` \| `game` \| `video` |
| `audioUrl` | String | — | Audio nền tự động phát |
| `content.elements` | Element[] | — | Danh sách layer: Định vị, kiểu (`text`, `image`)... |
| `content.animations` | Animation[] | — | Timeline animation: đối tượng thụ hưởng, hiệu ứng, thời gian... |
| `content.triggers` | Trigger[] | — | Logic tương tác: sự kiện + mảng Actions đi kèm |
| `gameConfig.gameType` | Enum | — | 12 loại: `quiz` \| `fill_blank` \| `match` \| `sequence` \| `hotspot` \| `label_image` \| `memory_flip` \| `word_scramble` \| `crossword` \| `swipe` \| `branching` \| `timed_sprint` |
| `gameConfig.data` | Mixed | — | Dữ liệu game — **AI dump tự do vào đây** |
| `gameConfig.correctAnswer` | Mixed | — | Đáp án (string / array / object — tùy game) |
| `gameConfig.passingScore` | Number | — | Điểm tối thiểu để đạt (default: `70`) |
| `gameConfig.maxAttempts` | Number | — | Số lần làm lại tối đa (default: `3`) |
| `gameConfig.timeLimit` | Number | — | Giới hạn thời gian (giây), `null` = không giới hạn |

**Indexes**: `{ courseId, order }`, `{ courseId, type }`

### Thiết kế `content` — Mảng lồng nhau (Nested Schemas)
Vừa được refactored từ Mixed tự do sang định nghĩa Schema tĩnh hoàn toàn (`src/modules/slides/schemas/slide-content.schema.ts`) nhưng vẫn đảm bảo tính linh động:

```json
// Ví dụ: slide type = "content"
{
  "content": {
    "elements": [
      { "id": "el_1", "type": "text", "value": "Chào mừng!", "x": 50, "y": 100 },
      { "id": "el_2", "type": "image", "src": "https://...", "x": 200, "y": 150 }
    ],
    "animations": [
      { "targetId": "el_1", "effect": "fade-in", "at": 0.5 },
      { "targetId": "el_2", "effect": "zoom", "at": 1.2 }
    ],
    "triggers": [
      { "on": "click", "targetId": "el_2", "action": "show", "showId": "el_3" }
    ]
  }
}
```

```json
// Ví dụ: slide type = "game", gameType = "quiz"
{
  "gameConfig": {
    "gameType": "quiz",
    "data": {
      "question": "Thủ đô của Việt Nam là gì?",
      "options": ["Hà Nội", "TP.HCM", "Đà Nẵng", "Huế"]
    },
    "correctAnswer": "Hà Nội",
    "passingScore": 70,
    "maxAttempts": 3,
    "timeLimit": 300
  }
}
```

---

## 4. UserProgress

**File**: [`src/modules/analytics/schemas/user-progress.schema.ts`](../src/modules/analytics/schemas/user-progress.schema.ts)  
**Collection**: `userprogresses`

Thiết kế **phẳng (flat)** để truy vấn nhanh khi học viên mở bài học.

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | ✅ auto | |
| `userId` | ObjectId → Users | ✅ | |
| `courseId` | ObjectId → Courses | ✅ | |
| `lastSlideId` | ObjectId → Slides | — | Slide cuối cùng đã xem — dùng cho **Resume** |
| `completedSlides` | ObjectId[] → Slides | — | Danh sách slide đã hoàn thành |
| `status` | Enum | — | `learning` (default) \| `completed` |
| `updatedAt` | Date | — | Thời gian cập nhật gần nhất |

**Indexes**: `{ userId, courseId }` — **unique** (1 record/user/course)

---

## 5. GameResults

**File**: [`src/modules/games/schemas/game-result.schema.ts`](../src/modules/games/schemas/game-result.schema.ts)  
**Collection**: `gameresults`

Dùng cho báo cáo hiệu suất của giảng viên. **Upsert theo `{ userId, slideId }`** — khi làm lại game, kết quả cũ bị ghi đè.

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | ✅ auto | |
| `userId` | ObjectId → Users | ✅ | |
| `slideId` | ObjectId → Slides | ✅ | Game slide nào |
| `gameType` | String | ✅ | Loại game (`quiz`, `match`...) |
| `score` | Number | ✅ | `0–100` |
| `duration` | Number | — | Thời gian hoàn thành (giây) |
| `status` | Enum | ✅ | `pass` \| `fail` |
| `attempt` | Number | — | Lần làm thứ mấy (default: `1`) |
| `createdAt` | Date | auto | |

**Indexes**: `{ userId, slideId }`, `{ slideId, status }`

---

## 6. GameSessions

**File**: [`src/modules/games/schemas/game-session.schema.ts`](../src/modules/games/schemas/game-session.schema.ts)  
**Collection**: `gamesessions`

Theo dõi trạng thái chơi game (start → complete). **Upsert theo `{ userId, slideId }`**.

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | ✅ auto | |
| `userId` | ObjectId → Users | ✅ | |
| `slideId` | ObjectId → Slides | ✅ | |
| `gameType` | String | ✅ | |
| `status` | Enum | ✅ | `start` \| `complete` |
| `attempt` | Number | — | Lần làm thứ mấy (default: `1`) |
| `startedAt` | Date | — | Thời gian bắt đầu |
| `completedAt` | Date | — | Thời gian hoàn thành |
| `duration` | Number | — | Thời gian hoàn thành (giây) |
| `score` | Number | — | Điểm (0–100) |
| `metadata` | Mixed | — | Dữ liệu bổ sung từ scoring engine |

**Indexes**: `{ userId, slideId, attempt }`, `{ slideId, status }`

---

## 7. Assets (Shared)

**File**: [`src/shared/schemas/asset.schema.ts`](../src/shared/schemas/asset.schema.ts)  
**Collection**: `assets`

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | ✅ auto | |
| `userId` | ObjectId → Users | ✅ | Người upload |
| `fileName` | String | ✅ | Tên file gốc |
| `fileUrl` | String | ✅ | URL Firebase Storage |
| `fileType` | Enum | ✅ | `image` \| `video` \| `audio` \| `pdf` |
| `size` | Number | ✅ | Kích thước (bytes) |
| `cdnUrl` | String | — | URL CDN phân phối |

**Indexes**: `{ userId, fileType }`
