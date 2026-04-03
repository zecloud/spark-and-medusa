# syntax=docker/dockerfile:1.4
# Stage 1: Build
FROM node:20-slim AS builder

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Install build tools that native modules may need
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*

COPY package.json ./
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --no-frozen-lockfile

COPY . .

# NODE_ENV=production is required for medusa build to generate .medusa/server
ENV NODE_ENV=production
RUN pnpm run build > /tmp/build.log 2>&1; \
    BUILD_EXIT=$?; \
    if [ $BUILD_EXIT -ne 0 ]; then \
      cat /tmp/build.log; \
      echo "Build failed with exit $BUILD_EXIT"; exit $BUILD_EXIT; \
    fi

# Verify build output exists
RUN if [ ! -d .medusa/server ]; then \
      echo "Error: expected build output directory .medusa/server was not generated"; \
      if [ -d .medusa ]; then \
        echo "Contents of .medusa/:"; \
        ls -la .medusa/; \
      else \
        echo "Contents of project root:"; \
        ls -la; \
      fi; \
      exit 1; \
    fi && ls -la .medusa/server/

# Stage 2: Production
FROM node:20-slim

WORKDIR /app

RUN npm install -g pnpm

COPY --from=builder /app/.medusa/server .
COPY --from=builder /app/package.json ./

RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --prod --no-frozen-lockfile

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD node -e "require('http').get('http://localhost:9000/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

EXPOSE 9000

CMD ["sh", "-c", "pnpm run predeploy && pnpm run start"]
