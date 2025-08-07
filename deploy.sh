#!/bin/bash

# Скрипт для деплоя на сервер
# Использование: ./deploy.sh

echo "🚀 Начинаем деплой Leka Beauty..."

# Проверяем, что находимся в правильной директории
if [ ! -f "package.json" ]; then
    echo "❌ Ошибка: package.json не найден. Запустите скрипт из корня проекта."
    exit 1
fi

# Останавливаем текущие контейнеры
echo "🛑 Останавливаем текущие контейнеры..."
docker-compose down

# Очищаем старые образы и мусор
echo "🧹 Очищаем неиспользуемые Docker образы..."
docker image prune -f
docker container prune -f

# Собираем новый образ
echo "🔨 Собираем новый Docker образ..."
docker-compose build --no-cache

# Запускаем контейнеры
echo "▶️ Запускаем контейнеры..."
docker-compose up -d

# Проверяем статус
echo "✅ Проверяем статус деплоя..."
sleep 10
docker-compose ps

echo "🎉 Деплой завершен!"
echo "📍 Сайт доступен по адресу: http://localhost:3000"
echo "📊 Логи: docker-compose logs -f"
