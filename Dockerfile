# Stage 1: Dependencies
FROM node:20-alpine AS deps

# Set working directory to /app
WORKDIR /app

# Copy package.json and package-lock.json to install dependencies
COPY package*.json ./

# Install dependencies with npm ci (clean install)
RUN npm ci

# Stage 2: Build
FROM node:20-alpine AS builder

# Set working directory to /app
WORKDIR /app

# Copy application code
COPY . .

# Copy node_modules from the deps stage
COPY --from=deps /app/node_modules ./node_modules

# Build the Next.js app (this should generate .next/standalone)
RUN npm run build

# Stage 3: Runner (production-ready)
FROM node:20-alpine AS runner

# Set working directory to /app
WORKDIR /app

# Copy the standalone build output, public files, and static assets
COPY --from=builder /app/.next/standalone /app/
COPY --from=builder /app/public /app/public
COPY --from=builder /app/.next/static /app/.next/static

# Expose port for the application
EXPOSE 3000

# Set environment variables
ENV PORT=3000
ENV HOSTNAME='0.0.0.0'

# Run the server with the correct command (ensure the server.js is correct)
CMD ["node", "server.js"]