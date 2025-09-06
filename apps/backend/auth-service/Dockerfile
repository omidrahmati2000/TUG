# Development stage
FROM node:22-alpine
WORKDIR /app


# Copy package files
COPY package*.json ./
COPY tsconfig*.json ./
COPY nest-cli.json ./

# Install all dependencies (including dev dependencies for watch mode)
RUN npm install

# Copy source code and configuration files
COPY src ./src


# Expose ports
EXPOSE 3004
EXPOSE 50051

# Create startup script for development with migrations and seeders
RUN echo '#!/bin/sh' > /app/start.sh && \
    echo 'set -e' >> /app/start.sh && \
    echo 'echo "Waiting for database to be ready..."' >> /app/start.sh && \
    echo 'sleep 10' >> /app/start.sh && \
    echo 'echo "Building TypeScript code..."' >> /app/start.sh && \
    echo 'npm run build' >> /app/start.sh && \
    echo 'echo "Running database migrations..."' >> /app/start.sh && \
    echo 'npm run migration:run || (echo "Migration failed" && exit 1)' >> /app/start.sh && \
    echo 'echo "Running database seeders..."' >> /app/start.sh && \
    echo 'npm run seed || echo "Seeder failed, continuing..."' >> /app/start.sh && \
    echo 'echo "Starting application in development mode..."' >> /app/start.sh && \
    echo 'npm run start:dev' >> /app/start.sh && \
    chmod +x /app/start.sh

# Start the application in development mode with live reload
CMD ["sh", "/app/start.sh"]