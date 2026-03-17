# Plan: Recipe App Startup — "Что приготовить?"

## Context

Решаем проблему "decision fatigue" при выборе блюда. Пользователь вводит продукты, которые есть дома, и получает простые пошаговые рецепты с картинками. Фокус на скорости и простоте приготовления.

Проект полностью пустой (только `README.md` и git). Строим с нуля.

---

## Оценка идеи

**Сильные стороны:**
- Реальная боль — "что приготовить?" — универсальная проблема
- Уникальный угол: не просто рецепты, а именно "из того, что есть"
- Гибридный AI подход даёт преимущество перед статичными кулинарными сайтами
- Простой путь монетизации: premium подписка, партнёрство с магазинами

**Риски:**
- Конкуренция: Supercook, Yummly, BigOven — уже делают это
- **Дифференциация**: фокус на простоте (≤30 мин, ≤5 шагов) + AI персонализация

---

## Tech Stack

| Слой | Технология | Причина |
|------|-----------|---------|
| Frontend | Next.js 14 (App Router) + TypeScript | SSR, SEO, легко портировать логику на mobile |
| Стили | Tailwind CSS + shadcn/ui | Быстрый UI, доступные компоненты |
| База данных | PostgreSQL + Prisma ORM | Надёжно, хорошая типизация |
| Auth | Auth.js (NextAuth v5) | Email + Google OAuth из коробки |
| Рецепты (реальные) | Spoonacular API | 360k+ рецептов с фото, поиск по ингредиентам |
| Рецепты (AI) | Claude API (claude-sonnet-4-6) | Генерация когда Spoonacular не находит |
| Деплой | Vercel + Vercel Postgres | Zero-config деплой Next.js |

---

## Архитектура

```
Пользователь вводит ингредиенты
        ↓
[Spoonacular API] → ищем рецепты по ингредиентам (min 3 результата)
        ↓ если < 3 результатов
[Claude API] → генерируем недостающие рецепты
        ↓
Показываем карточки: фото, название, время, сложность
        ↓
Пользователь выбирает → пошаговый рецепт с картинками
        ↓
Может сохранить в избранное (требует auth)
```

---

## Структура проекта

```
/app
  /page.tsx                    # Главная: ввод ингредиентов
  /recipes/page.tsx            # Список найденных рецептов
  /recipes/[id]/page.tsx       # Пошаговый рецепт
  /saved/page.tsx              # Сохранённые рецепты
  /auth/[...nextauth]/route.ts # Auth.js handler
  /api/recipes/search/route.ts # Поиск рецептов (Spoonacular + Claude)
  /api/recipes/save/route.ts   # Сохранение в избранное
/components
  /IngredientInput.tsx         # Tag-input для ввода продуктов
  /RecipeCard.tsx              # Карточка рецепта
  /RecipeSteps.tsx             # Пошаговые инструкции
  /SaveButton.tsx              # Кнопка сохранения
/lib
  /spoonacular.ts              # Клиент Spoonacular API
  /claude.ts                   # Клиент Claude API для генерации рецептов
  /prisma.ts                   # Prisma клиент (singleton)
/prisma
  /schema.prisma               # Схема БД
```

---

## Схема базы данных (Prisma)

```prisma
model User {
  id            String         @id @default(cuid())
  email         String         @unique
  name          String?
  image         String?
  savedRecipes  SavedRecipe[]
  accounts      Account[]
  sessions      Session[]
}

model SavedRecipe {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  recipeId    String   // Spoonacular ID или "ai-{hash}"
  title       String
  image       String?
  readyInMin  Int
  data        Json     // Полные данные рецепта (шаги, ингредиенты)
  createdAt   DateTime @default(now())

  @@unique([userId, recipeId])
}
```

---

## Ключевые API реализации

### `/lib/spoonacular.ts`
```
findRecipesByIngredients(ingredients: string[], limit: number)
getRecipeDetails(id: number)  // шаги + картинки
```

### `/lib/claude.ts`
```
generateRecipes(ingredients: string[], count: number): Recipe[]
// Промпт: "Придумай {count} простых рецептов (≤30 мин, ≤6 ингредиентов)
// из этих продуктов: {ingredients}. JSON формат с полями:
// title, readyInMinutes, servings, ingredients[], steps[]"
```

### `/api/recipes/search/route.ts`
```
1. Вызов Spoonacular findRecipesByIngredients
2. Если results.length < 3: вызов Claude generateRecipes
3. Мёрж и возврат unified Recipe[]
```

---

## Шаги реализации

1. **Инициализация проекта**
   - `npx create-next-app@latest` с TypeScript, Tailwind, App Router
   - Установка зависимостей: `prisma`, `@prisma/client`, `next-auth`, `@anthropic-ai/sdk`, `axios`

2. **База данных**
   - Настройка Prisma schema (User, SavedRecipe + NextAuth таблицы)
   - `prisma generate` + `prisma migrate dev`

3. **Auth**
   - Конфигурация Auth.js: Email + Google provider
   - Middleware для защиты `/saved`

4. **Spoonacular интеграция**
   - `/lib/spoonacular.ts` — поиск по ингредиентам + детали рецепта
   - ENV: `SPOONACULAR_API_KEY`

5. **Claude интеграция**
   - `/lib/claude.ts` — генерация рецептов с structured output
   - ENV: `ANTHROPIC_API_KEY`

6. **API роуты**
   - `POST /api/recipes/search` — гибридный поиск
   - `POST /api/recipes/save` — сохранение
   - `GET /api/recipes/saved` — список сохранённых

7. **UI компоненты**
   - `IngredientInput` — tag-input (добавление/удаление продуктов)
   - `RecipeCard` — фото, название, время, кнопка сохранить
   - `RecipeSteps` — нумерованные шаги с картинками

8. **Страницы**
   - Главная: hero + поле ввода ингредиентов + кнопка "Найти рецепты"
   - Результаты: сетка карточек с фильтром по времени
   - Детальная: пошаговый рецепт
   - Сохранённые: список избранного

9. **Деплой**
   - Vercel Postgres для БД
   - Vercel для хостинга
   - ENV переменные в Vercel dashboard

---

## Верификация

1. Открыть главную страницу — видим поле ввода ингредиентов
2. Ввести "яйца, сыр, помидоры" → нажать поиск
3. Должны появиться 3+ карточки рецептов с картинками и временем
4. Минимум 1 рецепт от Claude (если Spoonacular даёт < 3)
5. Нажать на рецепт → видим пошаговые инструкции
6. Войти через Google → нажать "Сохранить" → рецепт в `/saved`
7. Перейти в `/saved` → рецепт есть в списке

---

## Дальнейшие шаги (post-MVP)

- **Фото распознавание**: сфотографировал холодильник → ИИ определил продукты
- **Голосовой ввод**: "у меня есть картошка, лук и мясо"
- **Персонализация**: учёт диетических ограничений, прошлых предпочтений
- **Мобильное приложение**: React Native с той же бизнес-логикой
- **Монетизация**: Premium (без лимитов AI запросов), партнёрство с доставкой продуктов
