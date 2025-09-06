# Development Dockerfile for API Gateway
FROM node:22-alpine
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig*.json ./
COPY nest-cli.json ./

# Install all dependencies (including dev dependencies)
RUN npm install

# Copy source code
COPY src ./src

# Expose port
EXPOSE 8080

# Build the application first
RUN npm run build

# Create startup script for development mode with preserved build
RUN echo '#!/bin/sh' > /app/start.sh && \
    echo 'set -e' >> /app/start.sh && \
    echo 'echo "Starting API Gateway..."' >> /app/start.sh && \
    echo 'echo "Checking if build exists..."' >> /app/start.sh && \
    echo 'if [ ! -f /app/dist/main.js ]; then' >> /app/start.sh && \
    echo '  echo "Building application..."' >> /app/start.sh && \
    echo '  npm run build' >> /app/start.sh && \
    echo 'fi' >> /app/start.sh && \
    echo 'echo "Starting in development mode..."' >> /app/start.sh && \
    echo 'npm run start:dev' >> /app/start.sh && \
    chmod +x /app/start.sh

# Start the application in development mode
CMD ["sh", "/app/start.sh"]