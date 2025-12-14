# Stage 0: Build Frontend
FROM node:16-alpine AS builder  
WORKDIR /app

# Install dependencies first (better caching)
# Install dependencies first (better caching)
COPY OnlineJudgeFE/package.json OnlineJudgeFE/package-lock.json* ./
COPY OnlineJudgeFE/scripts ./scripts
RUN apk add --no-cache python3
RUN npm install

# Copy source code
COPY OnlineJudgeFE/ .

# Build
# Set node env to production
ENV NODE_ENV=production
# Rebuild DLL
RUN npm run build:dll
# Build dist (admin-next removed from build script)
RUN npm run build:legacy


# Stage 1: Nginx
FROM nginx:1.25-alpine

COPY --from=builder /app/dist /app/dist
COPY OnlineJudge/deploy/nginx/nginx.conf /etc/nginx/nginx.conf
