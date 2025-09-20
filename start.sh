#!/bin/bash

echo "🚀 Запуск Vibetone3 Autopilot в Docker..."

# Проверяем наличие Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Установите Docker и попробуйте снова."
    exit 1
fi

# Проверяем наличие docker-compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose не установлен. Установите docker-compose и попробуйте снова."
    exit 1
fi

# Останавливаем существующие контейнеры
echo "🛑 Останавливаем существующие контейнеры..."
docker-compose down

# Собираем и запускаем
echo "🔨 Собираем и запускаем контейнеры..."
docker-compose up --build -d

# Проверяем статус
echo "⏳ Ожидаем запуска..."
sleep 5

# Проверяем, что контейнер запущен
if docker-compose ps | grep -q "Up"; then
    echo "✅ Приложение успешно запущено!"
    echo "🌐 Откройте браузер и перейдите по адресу: http://localhost:8080"
    echo ""
    echo "📋 Полезные команды:"
    echo "  docker-compose logs -f    # Просмотр логов"
    echo "  docker-compose down       # Остановка"
    echo "  docker-compose restart    # Перезапуск"
else
    echo "❌ Ошибка запуска. Проверьте логи:"
    docker-compose logs
    exit 1
fi
