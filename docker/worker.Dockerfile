FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY src ./src
COPY .env .env

CMD ["node", "src/workers/order.worker.js"]