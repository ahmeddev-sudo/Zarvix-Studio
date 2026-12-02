FROM node:22-slim

WORKDIR /app

COPY package.json ./
RUN npm install --include=dev

COPY . .
RUN npm run build && mkdir -p /app/data/uploads && chown -R 1000:1000 /app

USER 1000

ENV NODE_ENV=production
ENV PORT=7860

EXPOSE 7860

CMD ["npm", "start"]
