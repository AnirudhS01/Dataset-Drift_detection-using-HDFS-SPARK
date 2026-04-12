# frontend/Dockerfile
FROM node:20-slim

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .

# Expose port configured in vite.config.js
EXPOSE 3000

CMD ["npm", "run", "dev"]
