FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
# devDependencies (vite) are required for the production build step
RUN npm ci --include=dev 2>/dev/null || npm install --include=dev

COPY . .

# Bake the API URL at build time via build arg
ARG VITE_API_URL=/api
ARG VITE_APP_NAME=PEAP Technologies
ARG VITE_GOOGLE_CLIENT_ID=
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_APP_NAME=$VITE_APP_NAME
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID

RUN npm run build

# Assets land in /assets; compose copies them into the shared volume on start
FROM alpine:3.19
COPY --from=builder /app/dist /assets