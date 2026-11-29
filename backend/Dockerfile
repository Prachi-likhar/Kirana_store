FROM node:20-alpine

RUN apk add --no-cache ffmpeg

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 4000

CMD ["sh", "-c", "npx knex migrate:latest --knexfile knexfile.js && node src/server.js"]
