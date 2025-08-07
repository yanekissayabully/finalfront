# Используем официальный образ Node.js
FROM node:18-alpine AS base

# Устанавливаем зависимости только при изменении package.json
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Обновляем npm до совместимой версии и устанавливаем таймауты
RUN npm install -g npm@10.8.3
RUN npm config set fetch-timeout 300000
RUN npm config set fetch-retry-mintimeout 20000
RUN npm config set fetch-retry-maxtimeout 120000

# Копируем файлы зависимостей
COPY package.json package-lock.json* ./
RUN \
    if [ -f package-lock.json ]; then npm ci --legacy-peer-deps --fetch-timeout=300000 --fetch-retry-mintimeout=20000 --fetch-retry-maxtimeout=120000; \
    else echo "Lockfile not found." && exit 1; \
    fi

# Пересборка исходного кода только при изменениях
FROM base AS builder
WORKDIR /app

# Обновляем npm до совместимой версии и устанавливаем таймауты
RUN npm install -g npm@10.8.3
RUN npm config set fetch-timeout 300000
RUN npm config set fetch-retry-mintimeout 20000
RUN npm config set fetch-retry-maxtimeout 120000

# Устанавливаем все зависимости (включая dev) для сборки
COPY package.json package-lock.json* ./
RUN \
    if [ -f package-lock.json ]; then npm ci --legacy-peer-deps --fetch-timeout=300000 --fetch-retry-mintimeout=20000 --fetch-retry-maxtimeout=120000; \
    else echo "Lockfile not found." && exit 1; \
    fi

COPY . .

# Отключаем телеметрию Next.js во время сборки
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# Продакшен образ, копируем только необходимые файлы
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Обновляем npm до совместимой версии и устанавливаем таймауты
RUN npm install -g npm@10.8.3
RUN npm config set fetch-timeout 300000
RUN npm config set fetch-retry-mintimeout 20000
RUN npm config set fetch-retry-maxtimeout 120000

# Устанавливаем только production зависимости
COPY package.json package-lock.json* ./
RUN \
    if [ -f package-lock.json ]; then npm ci --only=production --legacy-peer-deps --fetch-timeout=300000 --fetch-retry-mintimeout=20000 --fetch-retry-maxtimeout=120000; \
    else echo "Lockfile not found." && exit 1; \
    fi

# Копируем собранное приложение
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]