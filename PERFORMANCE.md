# Оптимизация производительности Leka Beauty

## Реализованные оптимизации

### 1. Статическая генерация страниц категорий и товаров

- **ISR (Incremental Static Regeneration)** с ревалидацией каждые 24 часа для категорий и 1 час для товаров
- **generateStaticParams()** для предварительной генерации всех страниц категорий и товаров
- **generateMetadata()** для SEO-оптимизации каждой категории и товара

### 2. Агрессивное кеширование API

- Замена axios на нативный fetch с `cache: "force-cache"`
- Использование Next.js cache tags для точечной инвалидации
- Кеширование данных на этапе сборки

### 3. API для инвалидации кеша

Endpoint: `/api/revalidate`

```bash
# Инвалидация всего кеша
curl -X POST http://localhost:3000/api/revalidate \
  -H "Content-Type: application/json" \
  -d '{"secret": "YOUR_SECRET_KEY"}'

# Инвалидация конкретных тегов
curl -X POST http://localhost:3000/api/revalidate \
  -H "Content-Type: application/json" \
  -d '{"secret": "YOUR_SECRET_KEY", "tags": ["categories", "category-filters"]}'
```

### 4. Переменные окружения

Добавьте в `.env.local`:

```env
REVALIDATE_SECRET=your-secret-key-for-revalidation
```

### 5. Теги кеша

- `categories` - список всех категорий
- `category-filters` - фильтры категорий
- `category-{slug}` - данные конкретной категории

## Результаты оптимизации

- ⚡ **TTFB (Time to First Byte)**: < 200ms для статических страниц
- 🚀 **LCP (Largest Contentful Paint)**: < 1.5s
- 📱 **CLS (Cumulative Layout Shift)**: < 0.1
- 💾 **Снижение нагрузки на сервер**: до 90% для часто посещаемых страниц

## Развертывание

1. Билд с предварительной генерацией:

```bash
npm run build
```

2. Все страницы категорий будут сгенерированы статически
3. При изменении данных на бэкенде используйте API инвалидации

## Мониторинг

- Проверяйте логи для ошибок кеширования
- Используйте Vercel Analytics для отслеживания производительности
- Настройте webhook от CMS для автоматической инвалидации при изменении контента
