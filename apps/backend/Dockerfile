# Backend Dockerfile for Express API
FROM node:24-alpine

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Copy root package.json and lockfiles
COPY package*.json ./
COPY turbo.json ./

# Copy workspace configurations
COPY apps/backend/package*.json ./apps/backend/
COPY packages/database/package*.json ./packages/database/
COPY packages/llm-config/package*.json ./packages/llm-config/

# Install dependencies for all workspaces
RUN npm install

# Copy package source code
COPY packages/ ./packages/
COPY apps/backend/ ./apps/backend/

# Build packages first (dependencies)
RUN cd packages/database && npm run build
RUN cd packages/llm-config && npm run build

# Set working directory to backend app
WORKDIR /app/apps/backend

# Add development user for better security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S express -u 1001
RUN chown -R express:nodejs /app
USER express

# Expose port
EXPOSE 3001

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Default command (can be overridden by docker-compose)
CMD ["npm", "run", "dev:backend"]