# 1단계: 빌드
FROM node:18-alpine AS builder

WORKDIR /app

# 의존성 파일 복사
COPY package.json package-lock.json* ./

# npm 설치 (node 이미지에 기본 포함되어 있음)
RUN npm install

# 소스 전체 복사
COPY . .

RUN npm run build

# 2단계: Nginx로 정적 파일 서빙
FROM nginx:alpine

# SPA 라우팅 대응용 Nginx 설정 (아래 nginx.conf 참고)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 빌드 결과물 복사
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]