# Cấu hình môi trường

## File `.env`

Tạo file `.env` ở thư mục `be/` (copy từ `.env.example` nếu có):

```env
# ── Server ─────────────────────────────────────────
PORT=3000

# ── MongoDB ────────────────────────────────────────
MONGODB_URI=mongodb://localhost:27017/gamebroker

# ── Redis ──────────────────────────────────────────
REDIS_HOST=localhost
REDIS_PORT=6379

# ── Firebase ───────────────────────────────────────
# Đặt file serviceAccountKey.json ở thư mục gốc be/
# Thêm vào .gitignore — KHÔNG commit file này!
FIREBASE_STORAGE_BUCKET=ten-du-an.appspot.com
CDN_DOMAIN=https://your-cloudfront-domain.com

# ── JWT ────────────────────────────────────────────
JWT_SECRET=change_this_to_a_strong_random_secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=another_strong_secret
JWT_REFRESH_EXPIRES_IN=7d
```

---

## Setup Local

### 1. Yêu cầu

- Node.js ≥ 20
- MongoDB ≥ 6 (local hoặc Atlas)
- Redis ≥ 6

### 2. Cài dependencies

```bash
cd be
npm install
```

### 3. Firebase Service Account

1. Vào [Firebase Console](https://console.firebase.google.com) → Project Settings → Service Accounts
2. Chọn **Generate new private key** → tải file JSON
3. Đặt file tại `be/serviceAccountKey.json`
4. File này đã được thêm vào `.gitignore` — **không commit**

### 4. Chạy development

```bash
npm run start:dev
```

Server khởi động tại `http://localhost:3000`

---

## Docker (tùy chọn)

Chạy MongoDB + Redis nhanh bằng Docker:

```bash
# MongoDB
docker run -d --name mongo -p 27017:27017 mongo:7

# Redis
docker run -d --name redis -p 6379:6379 redis:7-alpine
```

---

## Biến môi trường theo môi trường

| Biến | Development | Production |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017/gamebroker` | MongoDB Atlas URI |
| `REDIS_HOST` | `localhost` | Redis Cloud host |
| `PORT` | `3000` | Tuỳ cloud provider |
| `CDN_DOMAIN` | *(có thể để trống)* | CloudFront / CDN thật |
