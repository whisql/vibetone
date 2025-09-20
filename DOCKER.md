# Запуск в Docker

## Быстрый старт

```bash
# Запуск одной командой
./start.sh

# Или вручную
docker-compose up --build -d
```

## Доступ к приложению

После запуска приложение будет доступно по адресу: **http://localhost:8080**

## Управление контейнерами

```bash
# Просмотр статуса
docker-compose ps

# Просмотр логов
docker-compose logs -f

# Остановка
docker-compose down

# Перезапуск
docker-compose restart

# Пересборка
docker-compose up --build -d
```

## Настройка

1. Откройте http://localhost:8080 в браузере
2. Введите токен авторизации в поле "Auth Token"
3. Нажмите "Загрузить карту"
4. Включите автопилот
5. Выберите стратегию

## Структура Docker

- **Builder stage**: Node.js 18 Alpine для сборки приложения
- **Production stage**: Nginx Alpine для раздачи статических файлов
- **Port**: 8080 (внутренний и внешний)

## Требования

- Docker
- docker-compose
- 1GB свободного места
- Порты 8080 (должен быть свободен)

## Устранение проблем

### Порт 8080 занят
```bash
# Остановить контейнеры
docker-compose down

# Изменить порт в docker-compose.yml
# ports:
#   - "8081:8080"  # Внешний порт 8081

# Перезапустить
docker-compose up -d
```

### Ошибки сборки
```bash
# Очистить кэш Docker
docker system prune -a

# Пересобрать с нуля
docker-compose build --no-cache
docker-compose up -d
```

### Проблемы с правами
```bash
# Дать права на выполнение скрипта
chmod +x start.sh
```
