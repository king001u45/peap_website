FROM node:20-alpine AS builder

WORKDIR /app

# Install deps first (better layer caching)
COPY package.json package-lock.json* ./
RUN npm install

# Build production bundle
COPY . .
RUN npm run build

# ── Final stage: just the dist folder ──
FROM alpine:3.19
WORKDIR /dist
COPY --from=builder /app/dist .
