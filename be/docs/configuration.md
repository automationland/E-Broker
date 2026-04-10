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

# ── Supabase ───────────────────────────────────────
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=eyJ...
# SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_STORAGE_BUCKET=ten-bucket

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

### 4. Supabase

1. Vao Supabase Dashboard -> Project Settings -> API
2. Lay `SUPABASE_URL` va `anon` key (JWT bat dau bang `eyJ`)
3. Neu can quyen cao (server side), dung `service_role` key va set `SUPABASE_SERVICE_ROLE_KEY`
4. Tao bucket trong Storage va set `SUPABASE_STORAGE_BUCKET`

### 5. Chạy development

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

| Biến                        | Development                            | Production            |
| --------------------------- | -------------------------------------- | --------------------- |
| `MONGODB_URI`               | `mongodb://localhost:27017/gamebroker` | MongoDB Atlas URI     |
| `REDIS_HOST`                | `localhost`                            | Redis Cloud host      |
| `PORT`                      | `3000`                                 | Tuỳ cloud provider    |
| `CDN_DOMAIN`                | _(có thể để trống)_                    | CloudFront / CDN thật |
| `SUPABASE_URL`              | Project URL                            | Project URL           |
| `SUPABASE_ANON_KEY`         | Anon JWT                               | Anon JWT              |
| `SUPABASE_SERVICE_ROLE_KEY` | _(tuỳ chọn)_                           | Service role JWT      |
| `SUPABASE_STORAGE_BUCKET`   | Ten bucket                             | Ten bucket            |
