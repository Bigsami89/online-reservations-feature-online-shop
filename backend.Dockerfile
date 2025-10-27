# backend.Dockerfile
FROM node:20-alpine

# Create app directory
WORKDIR /app

# Install dependencies
COPY backend/package*.json ./
RUN npm ci

# Copy source
COPY backend/ ./

# Default envs (can be overridden by backend.env or Compose)
ENV NODE_ENV=development     PORT=3000

EXPOSE 3000

# For development, we keep it simple (nodemon is available locally if you prefer)
CMD [ "node", "server.js" ]
