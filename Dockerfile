# Multi-stage production build for Community Hero (Vite + Node/Express compiled to dist/)

# Stage 1: Build the React client-side assets and compile Express TypeScript server
FROM node:20-alpine AS builder
WORKDIR /app

# Copy dependency configs
COPY package*.json tsconfig.json vite.config.ts ./

# Install development dependencies
RUN npm ci

# Copy full application code
COPY src/ ./src/
COPY server/ ./server/
COPY server.ts ./
COPY index.html ./
COPY metadata.json ./

# Expose required environment variables for build steps
ENV NODE_ENV=production
ENV GOOGLE_MAPS_PLATFORM_KEY=""

# Build React assets to /dist and bundle server.ts to dist/server.cjs with esbuild
RUN npm run build

# Stage 2: Minimal runtime image
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# Install production dependencies only to minimize container size
COPY package*.json ./
RUN npm ci --only=production

# Copy built artifacts from Stage 1 builder
COPY --from=builder /app/dist ./dist

# Expose Port 3000 (Cloud Run standard port)
EXPOSE 3000

# Start the compiled CommonJS full-stack server
CMD ["node", "dist/server.cjs"]
