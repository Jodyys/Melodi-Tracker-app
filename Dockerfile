FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
ARG NEXT_PUBLIC_SUPABASE_URL=""
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY=""
ARG NEXT_PUBLIC_APP_URL="https://melodi.jodyys.web.id"
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV MELODI_DATA_DIR=/data
# Harden runtime image: remove npm/npx/yarn/corepack not needed to run `node server.js`
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn* \
    && addgroup -S melodi && adduser -S melodi -G melodi && mkdir -p /data && chown -R melodi:melodi /data
COPY --from=builder --chown=melodi:melodi /app/.next/standalone ./
COPY --from=builder --chown=melodi:melodi /app/.next/static ./.next/static
COPY --from=builder --chown=melodi:melodi /app/public ./public
USER melodi
EXPOSE 3000
CMD ["node", "server.js"]
