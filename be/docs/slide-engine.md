# Slide & Game Engine

## Tổng quan

`Slide` là đơn vị nội dung nhỏ nhất trong GameBroker. Mỗi khóa học (`Course`) có nhiều slide, mỗi slide có `type` xác định cách nó hiển thị và hoạt động.

```
Course
 └── Slide (order: 1) — type: "content"
 └── Slide (order: 2) — type: "video"
 └── Slide (order: 3) — type: "game" ← có gameConfig
 └── Slide (order: 4) — type: "content"
```

---

## Trường `content` — Flexible JSON Blob

Trường `content` chứa 3 mảng con, tất cả đều là `Mixed` (MongoDB không validate bên trong):

### `content.elements` — Danh sách Layer

Mỗi element là một layer trên canvas slide. Frontend/AI Builder tự định nghĩa cấu trúc.

```json
[
  {
    "id": "el_title",
    "type": "text",
    "value": "Bài 1: Giới thiệu",
    "x": 100, "y": 80,
    "style": { "fontSize": 32, "color": "#ffffff", "fontWeight": "bold" }
  },
  {
    "id": "el_img",
    "type": "image",
    "src": "https://cdn.example.com/slide1-bg.jpg",
    "x": 0, "y": 0, "w": 1280, "h": 720
  },
  {
    "id": "el_btn",
    "type": "button",
    "label": "Tiếp theo →",
    "x": 900, "y": 600,
    "action": "go_next"
  }
]
```

**Các loại element thường gặp**:
| `type` | Mô tả |
|---|---|
| `text` | Văn bản, hỗ trợ rich text |
| `image` | Ảnh (URL từ Firebase/CDN) |
| `video` | Video nhúng |
| `button` | Nút tương tác |
| `hotspot` | Vùng bấm ẩn trên ảnh |

### `content.animations` — Timeline Animation

Định nghĩa thời điểm element xuất hiện (tính theo giây từ khi slide load).

```json
[
  { "targetId": "el_title", "effect": "fade-in", "at": 0.0, "duration": 0.5 },
  { "targetId": "el_img",   "effect": "zoom",    "at": 0.3, "duration": 0.8 },
  { "targetId": "el_btn",   "effect": "slide-up","at": 2.0, "duration": 0.4 }
]
```

### `content.triggers` — Interaction Logic

Định nghĩa logic tương tác: sự kiện nào xảy ra → thực hiện hành động gì.

```json
[
  {
    "on": "click",
    "targetId": "el_btn",
    "action": "go_next"
  },
  {
    "on": "click",
    "targetId": "el_hotspot_1",
    "action": "show",
    "showId": "el_popup_info"
  },
  {
    "on": "media_end",
    "targetId": "el_video_1",
    "action": "show",
    "showId": "el_btn_continue"
  }
]
```

**Các action hỗ trợ**:
| `action` | Mô tả |
|---|---|
| `go_next` | Chuyển sang slide tiếp theo |
| `show` | Hiện element có `showId` |
| `hide` | Ẩn element |
| `play_audio` | Phát audio |
| `play_animation` | Chạy animation của một element |

---

## Trường `gameConfig` — Game Slides

Chỉ có khi `type === "game"`. Cấu trúc của `data` thay đổi theo `gameType`.

### `quiz` — Câu hỏi trắc nghiệm

```json
{
  "gameType": "quiz",
  "data": {
    "question": "Thủ đô của Việt Nam là gì?",
    "options": ["Hà Nội", "TP.HCM", "Đà Nẵng", "Huế"],
    "timeLimit": 30
  },
  "correctAnswer": "Hà Nội"
}
```

### `match` — Nối cột

```json
{
  "gameType": "match",
  "data": {
    "instruction": "Nối từ với nghĩa đúng",
    "pairs": [
      { "left": "Cat",  "right": "Mèo" },
      { "left": "Dog",  "right": "Chó" },
      { "left": "Bird", "right": "Chim" }
    ]
  },
  "correctAnswer": [
    { "left": "Cat",  "right": "Mèo" },
    { "left": "Dog",  "right": "Chó" },
    { "left": "Bird", "right": "Chim" }
  ]
}
```

### `swipe` — Phân loại vuốt

```json
{
  "gameType": "swipe",
  "data": {
    "instruction": "Vuốt phải = Đúng, Vuốt trái = Sai",
    "cards": [
      { "id": "c1", "text": "Trái đất quay quanh Mặt Trời" },
      { "id": "c2", "text": "Mặt Trời quay quanh Trái Đất" }
    ]
  },
  "correctAnswer": { "c1": "right", "c2": "left" }
}
```

### `memory_flip` — Lật bài

```json
{
  "gameType": "memory_flip",
  "data": {
    "pairs": [
      { "id": "p1", "cardA": "🐱", "cardB": "Cat" },
      { "id": "p2", "cardA": "🐶", "cardB": "Dog" }
    ]
  },
  "correctAnswer": null
}
```

---

## Luồng AI tạo Slide

```
AI Builder
  │
  │  POST /slides
  │  Body: { courseId, order, type: "game", gameConfig: { ... } }
  │
  ▼
NestJS SlidesController
  │
  │  Không validate nội dung bên trong content/gameConfig
  │  Chỉ kiểm tra: courseId tồn tại, type hợp lệ
  │
  ▼
MongoDB — lưu document as-is
```

> 💡 **Lợi thế**: Khi thêm loại game mới, không cần thay đổi backend schema — chỉ cần Frontend biết cách render `gameConfig.data` của loại game đó.

---

## Tính điểm & Kết quả

> Chi tiết đầy đủ về kiến trúc Game Engine → xem [game-engine.md](./game-engine.md)

Khi học viên submit game, flow xử lý:

```
POST /games/submit
  { userId, slideId, answers, duration }
      │
      ▼
GamesService.submitGame()
  ├── 1. Load slide → validate type === "game" && gameConfig exists
  ├── 2. Anti-cheat: kiểm tra maxAttempts (default 3, từ gameConfig)
  ├── 3. Anti-cheat: kiểm tra timeLimit (nếu có)
  ├── 4. GameEngineRegistry → resolve ScoringEngine theo gameType
  │       ├── QuizScoringEngine   (gameType = "quiz")
  │       └── MatchScoringEngine  (gameType = "match")
  ├── 5. Engine.calculate(answers, correctAnswer) → score (0-100)
  ├── 6. So sánh score >= gameConfig.passingScore → "pass"/"fail"
  ├── 7. Upsert GameResult (ghi đè kết quả cũ)
  └── 8. Upsert GameSession (status → "complete")
      │
      ▼
Response: { score, status, attempt, duration, metadata }
```

**Thêm loại game mới**: Chỉ cần tạo ScoringEngine mới + đăng ký trong `games.module.ts`. Không cần sửa Service hay Controller.
