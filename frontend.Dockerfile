FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

# Bake the API URL at build time via build arg
ARG VITE_API_URL=http://localhost/api
ARG VITE_APP_NAME=PEAP Technologies
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_APP_NAME=$VITE_APP_NAME

RUN npm run build

FROM alpine:3.19
WORKDIR /dist
COPY --from=builder /app/dist .