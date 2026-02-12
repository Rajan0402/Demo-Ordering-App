FROM node:25-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY src ./src
COPY .env .env

EXPOSE 3000

CMD ["node", "src/server.js"]