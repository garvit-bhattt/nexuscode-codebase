# Stage 0: Build Frontend
FROM node:16-alpine AS builder  
WORKDIR /app

# Install dependencies first (better caching)
COPY OnlineJudgeFE/package.json OnlineJudgeFE/package-lock.json* ./
# Use specific npm version if needed, or just install
# Webpack 3 needs older node/npm, node 16 should be okay, maybe node 14 if it fails.
# Using npm install --unsafe-perm because of node-gyp issues sometimes
RUN npm install

# Copy source code
COPY OnlineJudgeFE/ .

# Build
# Set node env to production
ENV NODE_ENV=production
# Rebuild DLL
RUN npm run build:dll
# Build dist
RUN npm run build


# Stage 1: Nginx
FROM nginx:1.25-alpine

COPY --from=builder /app/dist /app/dist
COPY OnlineJudge/deploy/nginx/nginx.conf /etc/nginx/nginx.conf
