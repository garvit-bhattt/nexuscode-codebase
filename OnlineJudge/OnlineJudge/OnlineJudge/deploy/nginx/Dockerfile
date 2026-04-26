# Stage 1: Build OnlineJudgeFE (Vue)
FROM node:16-alpine AS fe-builder  
WORKDIR /app

# Install dependencies first (better caching)
COPY OnlineJudgeFE/package.json OnlineJudgeFE/package-lock.json* ./
RUN apk add --no-cache python3
RUN npm install

# Copy source code
COPY OnlineJudgeFE/ .

# Build
ENV NODE_ENV=production
RUN npm run build:dll
RUN npm run build:legacy

# Stage 2: Nginx
FROM nginx:1.25-alpine

COPY --from=fe-builder /app/dist /app/fe
COPY OnlineJudge/deploy/nginx/nginx.conf /etc/nginx/nginx.conf
