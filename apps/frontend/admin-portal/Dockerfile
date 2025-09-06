# Development Dockerfile for Admin Portal (React + Vite)
FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY vite.config.ts ./
COPY tailwind.config.js ./
COPY tsconfig.json ./
COPY postcss.config.js ./
COPY index.html ./

# Install all dependencies (including dev dependencies)
RUN npm install

# Copy source code
COPY src ./src
COPY public ./public

# Expose port (Vite default)
EXPOSE 3000

# Add environment variable for host binding
ENV HOST=0.0.0.0
ENV PORT=3000

# Start the application in development mode with live reload
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]