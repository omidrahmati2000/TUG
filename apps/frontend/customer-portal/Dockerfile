# Development with Vite
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY vite.config.ts ./
COPY tailwind.config.js ./
COPY tsconfig.json ./
COPY postcss.config.js ./
COPY index.html ./

# Install dependencies
RUN npm install

# Copy source code
COPY src ./src
COPY public ./public

# Expose port
EXPOSE 3000

# Add environment variable for host binding
ENV HOST=0.0.0.0
ENV PORT=3000

# Start Vite dev server
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]