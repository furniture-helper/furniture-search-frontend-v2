FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app
ARG NEXT_PUBLIC_API_BASE_URL
ARG SITE_URL
ARG AUTH_FRONTEND_URI
ARG AUTH_TOKEN_ENDPOINT
ARG AUTH_LOGOUT_ENDPOINT
ENV NEXT_PUBLIC_API_BASE_URL=${NEXT_PUBLIC_API_BASE_URL}
ENV SITE_URL=${SITE_URL}
ENV AUTH_FRONTEND_URI=${AUTH_FRONTEND_URI}
ENV AUTH_TOKEN_ENDPOINT=${AUTH_TOKEN_ENDPOINT}
ENV AUTH_LOGOUT_ENDPOINT=${AUTH_LOGOUT_ENDPOINT}

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -S nextjs && adduser -S nextjs -G nextjs
COPY --from=builder --chown=nextjs:nextjs /app/public ./public
COPY --from=builder --chown=nextjs:nextjs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nextjs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
