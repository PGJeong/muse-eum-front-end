# 1단계: 빌드
FROM node:18-alpine AS builder

WORKDIR /app

# pnpm 설치
RUN npm install -g pnpm@9.12.3

COPY . .

RUN pnpm install
RUN pnpm build

# 2단계: Nginx로 정적 파일 서빙
FROM nginx:alpine

# SPA 라우팅 대응용 Nginx 설정 (아래 nginx.conf 참고)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 빌드 결과물 복사
COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
