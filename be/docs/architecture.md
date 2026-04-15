# Tổng quan Kiến trúc

## Tech Stack

| Layer        | Công nghệ                            |
| ------------ | ------------------------------------ |
| Runtime      | Node.js 22 + TypeScript 5            |
| Framework    | NestJS 11                            |
| Database     | MongoDB 7 (qua Mongoose)             |
| Cache        | Redis (cache-manager + ioredis)      |
| File Storage | Firebase Admin SDK → GCS             |
| Config       | `@nestjs/config` + `.env`            |
| Validation   | `class-validator` + `ValidationPipe` |

---

## Cấu trúc thư mục

```
src/
├── core/                  # Infrastructure — kết nối DB, Cache, Firebase
│   ├── database/          # MongooseModule.forRoot(...)
│   ├── cache/             # RedisModule (CacheModule global)
│   └── firebase/          # FirebaseService — Storage, CDN URL
│
├── modules/               # Domain features
│   ├── auth/              # Đăng nhập, JWT, refresh token
│   ├── users/             # CRUD User + schema
│   ├── courses/           # CRUD Course + schema
│   ├── slides/            # CRUD Slide + schema
│   ├── games/             # Game Service: scoring engines (Strategy Pattern), anti-cheat, GameResult/GameSession
│   ├── analytics/         # Tiến độ học viên (UserProgress)
│   └── ai/                # AI integration
│
├── shared/                # Dùng chung toàn app
│   ├── constants/         # ErrorCode enum
│   ├── filters/           # HttpExceptionFilter
│   ├── interceptors/      # LoggingInterceptor
│   └── schemas/           # Asset schema (shared)
│
└── main.ts                # Bootstrap: ValidationPipe, Filter, Interceptor
```

---

## Luồng Request

```
Client Request
    │
    ▼
[LoggingInterceptor]        ← Ghi log method, URL, thời gian phản hồi
    │
    ▼
[ValidationPipe]            ← Validate DTO (class-validator)
    │
    ▼
[Controller]
    │
    ▼
[Service]                   ← Business logic
    │
    ├──▶ [MongoDB / Mongoose]
    ├──▶ [Redis Cache]
    └──▶ [FirebaseService]
    │
    ▼
[HttpExceptionFilter]       ← Format lỗi chuẩn { statusCode, errorCode, message }
    │
    ▼
Client Response
```

---

## Module Dependencies

```
AppModule
 ├── CoreModule
 │    ├── DatabaseModule    (MongooseModule global)
 │    ├── RedisModule       (CacheModule global)
 │    └── FirebaseModule    (FirebaseService global)
 │
 ├── SharedModule
 ├── AuthModule   ──depends──▶  UsersModule
 ├── UsersModule
 ├── CoursesModule
 ├── SlidesModule
 ├── GamesModule
 ├── AnalyticsModule
 └── AiModule
```

---

## Xử lý lỗi chuẩn

Mọi exception đều được `HttpExceptionFilter` format thành:

```json
{
  "statusCode": 404,
  "errorCode": "RESOURCE_NOT_FOUND",
  "message": "Course không tồn tại",
  "timestamp": "2026-04-08T05:00:00.000Z",
  "path": "/courses/abc123"
}
```

Danh sách `errorCode` xem tại [`src/shared/constants/error-code.enum.ts`](../src/shared/constants/error-code.enum.ts).
