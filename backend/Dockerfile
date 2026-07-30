FROM docker.io/oven/bun:1-alpine

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

COPY src ./src
COPY tsconfig.json ./
COPY docker-entrypoint.sh ./

EXPOSE 3000

ENTRYPOINT ["./docker-entrypoint.sh"]
