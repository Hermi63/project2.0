# 🍽 Что приготовить?

Веб-приложение, которое решает проблему «decision fatigue» — вводишь продукты из холодильника, получаешь простые рецепты.
Гибридный поиск: база из 360 000+ рецептов Spoonacular + генерация через Claude AI.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?logo=tailwindcss)
![Claude AI](https://img.shields.io/badge/Claude-Sonnet_4.6-orange)

## Возможности

- **Поиск по ингредиентам** — введи продукты, получи рецепты до 30 минут
- **Гибридный поиск** — Spoonacular API + Claude AI для гарантированного результата
- **Избранное** — сохраняй рецепты в localStorage без регистрации
- **Пошаговые инструкции** — детальные шаги для каждого рецепта
- **Адаптивный дизайн** — работает на мобильных, планшетах и десктопе

## Технологии

| Компонент | Технология |
|-----------|-----------|
| Фреймворк | Next.js 16 (App Router, Turbopack) |
| Язык | TypeScript 5.9 |
| Стили | Tailwind CSS 4 |
| AI | Anthropic SDK (Claude Sonnet 4.6) |
| API рецептов | Spoonacular API |
| ORM | Prisma (PostgreSQL) |
| HTTP клиент | Axios |

## Быстрый старт

### Требования

- Node.js 18+
- PostgreSQL (для кеширования и логов)
- API ключи: [Spoonacular](https://spoonacular.com/food-api) и [Anthropic](https://console.anthropic.com/settings/keys)

### Установка

```bash
# Клонировать репозиторий
git clone https://github.com/Hermi63/vishlistfowwork.git
cd vishlistfowwork

# Установить зависимости
npm install

# Настроить переменные окружения
cp .env.example .env
```

### Переменные окружения

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
SPOONACULAR_API_KEY=""    # Ключ Spoonacular API
ANTHROPIC_API_KEY=""      # Ключ Anthropic API
```

### Запуск

```bash
# Применить миграции БД
npx prisma db push

# Запустить в режиме разработки
npm run dev
```

Приложение будет доступно на `http://localhost:3000`

## Архитектура

### Структура проекта

```
src/
├── app/
│   ├── page.tsx              # Главная — ввод ингредиентов
│   ├── recipes/
│   │   ├── page.tsx          # Результаты поиска
│   │   └── [id]/page.tsx     # Детальный рецепт
│   ├── saved/page.tsx        # Избранные рецепты
│   └── api/recipes/
│       ├── search/route.ts   # POST — гибридный поиск
│       └── [id]/route.ts     # GET — рецепт по ID
├── components/
│   ├── Header.tsx            # Навигация
│   ├── IngredientInput.tsx   # Ввод продуктов (tag-input)
│   ├── RecipeCard.tsx        # Карточка рецепта
│   ├── RecipeSteps.tsx       # Пошаговые инструкции
│   └── SaveButton.tsx        # Кнопка избранного
└── lib/
    ├── types.ts              # TypeScript типы
    ├── spoonacular.ts        # Клиент Spoonacular API
    ├── claude.ts             # Генерация рецептов через Claude
    ├── favorites.ts          # Работа с localStorage
    └── rate-limit.ts         # Rate limiting по IP
```

### Как работает поиск

```
Ввод ингредиентов → POST /api/recipes/search
                         │
                         ├─→ Spoonacular API (с кешем на 1 час)
                         │        │
                         │        └─→ Результаты
                         │
                         └─→ Если < 3 результатов
                                  │
                                  └─→ Claude AI генерирует дополнительные рецепты
                                           │
                                           └─→ Объединённый массив Recipe[]
```

### Оптимизации

- **In-memory кеш** — результаты Spoonacular кешируются на 1 час (экономия API points)
- **Bulk запросы** — детали нескольких рецептов загружаются одним запросом
- **sessionStorage** — рецепт сохраняется при клике для мгновенной загрузки
- **Rate limiting** — 10 запросов в минуту по IP

## API

### `POST /api/recipes/search`

Поиск рецептов по ингредиентам.

**Запрос:**
```json
{
  "ingredients": ["яйца", "сыр", "помидоры"]
}
```

**Ответ:**
```json
{
  "recipes": [
    {
      "id": "12345",
      "title": "Омлет с сыром",
      "image": "https://img.spoonacular.com/...",
      "readyInMinutes": 15,
      "servings": 2,
      "ingredients": [...],
      "steps": [...],
      "source": "spoonacular"
    }
  ]
}
```

**Ограничения:** 1–15 ингредиентов, макс. 50 символов каждый.

### `GET /api/recipes/[id]`

Получение рецепта по ID (только Spoonacular).

## База данных

```prisma
model CachedSearch {
  id             String   @id @default(cuid())
  ingredientsKey String   @unique    // Хеш ингредиентов
  results        Json                // Кешированные рецепты
  expiresAt      DateTime
  createdAt      DateTime @default(now())
}

model UsageLog {
  id        String   @id @default(cuid())
  ip        String                   // IP пользователя
  type      String                   // "search" | "ai_generate"
  query     String                   // Ингредиенты
  createdAt DateTime @default(now())
}
```

## Скрипты

| Команда | Описание |
|---------|----------|
| `npm run dev` | Запуск в dev-режиме (Turbopack) |
| `npm run build` | Сборка для продакшена |
| `npm start` | Запуск продакшен-сервера |
| `npm run lint` | Проверка кода |

## Лицензия

MIT
