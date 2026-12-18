# syntax=docker/dockerfile:1

# ---- 1) ติดตั้ง dependencies ----
FROM node:22-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- 2) build Next.js (output: "standalone") ----
FROM node:22-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# ตอน build ไม่มี DB ให้ต่อ: ให้หน้าแรก (ISR) prerender แบบข้อมูลว่างแทนการ build ล้ม
# ตอนรันจริงหน้าแรกจะดึงข้อมูลจริงใหม่ภายใน 60 วินาที (revalidate) ตั้งไว้เฉพาะ stage นี้ ไม่ติดไปตอนรันจริง
ENV SKIP_DB_AT_BUILD=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# เลขเวอร์ชันที่แสดงท้ายเว็บ: deploy/auto-deploy.sh ส่ง tag มา (เช่น v1.0.1) ถ้า build เองจะว่าง = ไม่แสดง
ARG APP_VERSION=""
ENV NEXT_PUBLIC_APP_VERSION=$APP_VERSION
RUN npm run build

# ---- 3) image สำหรับรันจริง (เล็ก ไม่มี source / devDependencies) ----
FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=127.0.0.1 \
    PORT=3100

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# โฟลเดอร์ cache ของรูปที่ Next ย่อ/แปลงแล้ว: docker-compose mount เป็น volume ให้รอด deploy ใหม่ (ไม่ต้องแปลงรูปซ้ำทุกครั้ง)
RUN mkdir -p /app/.next/cache && chown node:node /app/.next/cache

USER node
CMD ["node", "server.js"]
