FROM node:22-slim

WORKDIR /app

# Build tools voor native Node-addons zoals better-sqlite3 (werkt op x64 én Apple Silicon)
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["sh", "-c", "mkdir -p /app/database && npm run db:migrate && npm run start"]
