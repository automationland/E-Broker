# GameBroker — Backend API

> NestJS · MongoDB · Redis · Firebase Storage

Platform tạo và phân phối khóa học tương tác với tính năng gamification — học viên học qua slide, mini-game, và video.

---

## 📚 Tài liệu

| Tài liệu | Mô tả |
|---|---|
| [Tổng quan kiến trúc](./docs/architecture.md) | Module structure, tech stack, luồng request |
| [Database Schemas](./docs/schemas.md) | Thiết kế MongoDB collections và quan hệ dữ liệu |
| [API Reference](./docs/api.md) | Danh sách endpoint, request/response mẫu |
| [Cấu hình môi trường](./docs/configuration.md) | Biến môi trường và cách setup local |
| [Slide & Game Engine](./docs/slide-engine.md) | Cách `content` / `gameConfig` hoạt động với AI Builder |

---

## 🚀 Chạy nhanh

```bash
# Cài dependencies
npm install

# Chạy development (watch mode)
npm run start:dev
```

> Xem chi tiết cấu hình `.env` tại [docs/configuration.md](./docs/configuration.md)

---

## 🛠 Tech Stack

- **Framework**: NestJS 11
- **Database**: MongoDB (Mongoose)
- **Cache**: Redis (`@nestjs/cache-manager`)
- **Storage**: Firebase Admin SDK
- **Language**: TypeScript 5
