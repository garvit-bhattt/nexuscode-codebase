FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Use ts-node to run if needed, or compiled JS
# For dev, we might want to watch files, but for now let's just run it
CMD ["node", "dist/index.js"]
