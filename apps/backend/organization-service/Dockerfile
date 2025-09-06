# Development Dockerfile for Organization Service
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


# Expose gRPC port
EXPOSE 50053

# Start the application in development mode with live reload
CMD ["npm", "run", "start:dev"]