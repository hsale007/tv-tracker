FROM node:22-bookworm-slim AS frontend

WORKDIR /app/client

COPY client/package*.json ./
RUN npm ci --include=dev

COPY client/ ./

ENV VITE_API_URL=/VITE_API_URL

RUN npm run build

FROM node:22-bookworm-slim AS backend

RUN apt-get update && apt-get install -y openssl 

RUN rm -rf /var/lib/apt/lists/*

WORKDIR /app/server

COPY server/package*.json ./
RUN npm ci --include=dev

COPY server/ ./

RUN npm run build

COPY --from=frontend /app/client/dist /app/client/dist

ENV NODE_ENV=production

USER node

CMD ["npm", "start"]