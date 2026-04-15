# API Reference

> Base URL: `http://localhost:3000`  
> Tất cả response lỗi theo format chuẩn — xem [architecture.md](./architecture.md#xử-lý-lỗi-chuẩn)

---

## Authentication

> *(Module đang phát triển — JWT Bearer Token)*

| Method | Path | Mô tả |
|---|---|---|
| `POST` | `/auth/register` | Đăng ký tài khoản |
| `POST` | `/auth/login` | Đăng nhập, nhận access + refresh token |
| `POST` | `/auth/refresh` | Làm mới access token |
| `POST` | `/auth/logout` | Đăng xuất (xóa refresh token) |

---

## Users

| Method | Path | Mô tả |
|---|---|---|
| `GET` | `/users` | Danh sách user (Admin) |
| `GET` | `/users/:id` | Thông tin một user |
| `PATCH` | `/users/:id` | Cập nhật thông tin |
| `DELETE` | `/users/:id` | Xóa user |

---

## Courses

| Method | Path | Mô tả |
|---|---|---|
| `POST` | `/courses` | Tạo khóa học mới |
| `GET` | `/courses?page=1&limit=10` | Danh sách khóa học (có phân trang) |
| `GET` | `/courses/:id` | Chi tiết khóa học |
| `PATCH` | `/courses/:id` | Cập nhật khóa học |
| `DELETE` | `/courses/:id` | Xóa khóa học |
| `PATCH` | `/courses/:id/publish` | Công khai / ẩn khóa học |
| `PATCH` | `/courses/:id/branding` | Cập nhật Branding (Theme Color, Logo) |

### POST `/courses` — Request Body

```json
{
  "tenantId": "tenant_abc",
  "title": "Khóa học Lịch Sử Việt Nam",
  "thumbnail": "https://cdn.example.com/thumb.jpg",
  "instructorId": "664f1a2b3c4d5e6f7a8b9c0d",
  "config": {
    "themeColor": "#1a73e8",
    "passScore": 75,
    "maxAttempts": 3,
    "isPublished": false
  }
}
```

---

## Slides

| Method | Path | Mô tả |
|---|---|---|
| `POST` | `/slides` | Tạo slide mới (AI/Builder dump JSON) |
| `GET` | `/slides?courseId=:id` | Tất cả slide của một khóa học |
| `GET` | `/slides/:id` | Chi tiết một slide |
| `PATCH` | `/slides/:id` | Cập nhật slide |
| `DELETE` | `/slides/:id` | Xóa slide |
| `PATCH` | `/slides/reorder` | Kéo thả, sắp xếp hàng loạt slide |

### PATCH `/slides/reorder` — Request Body

```json
{
  "courseId": "664f1a2b3c4d5e6f7a8b9c0d",
  "slideIds": [
    "664f1b2b3c4d5e6f7a8b9c1d",
    "664f1a2b3c4d5e6f7a8b9c0e",
    "664f1c2b3c4d5e6f7a8b9c2a"
  ]
}
```

### POST `/slides` — Content Slide

```json
{
  "courseId": "664f1a2b3c4d5e6f7a8b9c0d",
  "order": 1,
  "type": "content",
  "audioUrl": "https://cdn.example.com/audio/intro.mp3",
  "content": {
    "elements": [
      { "id": "el_1", "type": "text", "value": "Xin chào!", "x": 100, "y": 200 }
    ],
    "animations": [
      { "targetId": "el_1", "effect": "fade-in", "at": 0.5 }
    ],
    "triggers": []
  }
}
```

### POST `/slides` — Game Slide

```json
{
  "courseId": "664f1a2b3c4d5e6f7a8b9c0d",
  "order": 3,
  "type": "game",
  "content": { "elements": [], "animations": [], "triggers": [] },
  "gameConfig": {
    "gameType": "quiz",
    "data": {
      "question": "Năm nào Việt Nam thống nhất?",
      "options": ["1973", "1975", "1976", "1978"],
      "timeLimit": 30
    },
    "correctAnswer": "1975"
  }
}
```

---

## Games (Submit & Results)

| Method | Path | Mô tả |
|---|---|---|
| `POST` | `/games/submit` | Nộp kết quả game (tự động tính điểm) |
| `GET` | `/games/results?slideId=:id` | Kết quả game của một slide (Giảng viên) |
| `GET` | `/games/results/me` | Kết quả game của học viên hiện tại |

> Chi tiết kiến trúc scoring engine → xem [game-engine.md](./game-engine.md)

### POST `/games/submit` — Request Body

```json
{
  "userId": "664f1a2b3c4d5e6f7a8b9c0d",
  "slideId": "664f1a2b3c4d5e6f7a8b9c0e",
  "answers": ["A", "B", "C"],
  "duration": 120
}
```

| Field | Type | Bắt buộc | Mô tả |
|---|---|---|---|
| `userId` | MongoId | ✅ | ID user (tạm — sau chuyển sang AuthGuard) |
| `slideId` | MongoId | ✅ | Slide chứa game |
| `answers` | any | ✅ | Câu trả lời — format tùy loại game |
| `duration` | Number | ✅ | Thời gian hoàn thành (giây), ≥ 0 |

**Format `answers` theo game type:**

| Game Type | Format | Ví dụ |
|---|---|---|
| `quiz` | `string[]` | `["A", "B", "C"]` |
| `match` | `Array<{ left, right }>` | `[{ "left": "Cat", "right": "Mèo" }]` |

### POST `/games/submit` — Response

```json
{
  "score": 85,
  "status": "pass",
  "attempt": 2,
  "duration": 120,
  "metadata": { "correctCount": 4, "total": 5 }
}
```

---

## Analytics (Tiến độ học viên)

| Method | Path | Mô tả |
|---|---|---|
| `GET` | `/analytics/progress/:courseId` | Tiến độ của học viên hiện tại trong một khóa học |
| `POST` | `/analytics/progress/update` | Cập nhật slide vừa hoàn thành |
| `GET` | `/analytics/course/:courseId/stats` | Thống kê tổng quan cho giảng viên |

### GET `/analytics/progress/:courseId` — Response

```json
{
  "courseId": "664f1a2b3c4d5e6f7a8b9c0d",
  "lastSlideId": "664f1a2b3c4d5e6f7a8b9c11",
  "completedSlides": ["...id1", "...id2"],
  "status": "learning",
  "updatedAt": "2026-04-08T05:00:00.000Z"
}
```

---

## Format lỗi chuẩn

```json
{
  "statusCode": 400,
  "errorCode": "BAD_REQUEST_VALIDATION",
  "message": ["courseId must be a mongodb id"],
  "timestamp": "2026-04-08T05:00:00.000Z",
  "path": "/slides"
}
```

Danh sách `errorCode`: xem [`src/shared/constants/error-code.enum.ts`](../src/shared/constants/error-code.enum.ts)
