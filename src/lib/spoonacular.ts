import axios from "axios";
import { Recipe, Ingredient, Step } from "./types";
import { translateIngredients } from "./ingredients-translate";

const API_BASE = "https://api.spoonacular.com";
const API_KEY = process.env.SPOONACULAR_API_KEY;
if (!API_KEY) {
  console.warn("SPOONACULAR_API_KEY не установлен — поиск Spoonacular недоступен");
}

const AXIOS_TIMEOUT = 15000; // 15 секунд таймаут

// Простой in-memory кеш (TTL 1 час, макс 100 записей)
const cache = new Map<string, { data: Recipe[]; expires: number }>();
const CACHE_TTL = 60 * 60 * 1000; // 1 час
const MAX_CACHE_SIZE = 100;

interface SpoonacularResult {
  id: number;
  title: string;
  image: string;
  usedIngredientCount: number;
  missedIngredientCount: number;
}

interface SpoonacularDetail {
  id: number;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  extendedIngredients: {
    name: string;
    amount: number;
    unit: string;
  }[];
  analyzedInstructions: {
    steps: {
      number: number;
      step: string;
      equipment: { image: string }[];
    }[];
  }[];
}

// Поиск рецептов по списку ингредиентов
export async function findRecipesByIngredients(
  ingredients: string[],
  limit: number = 6
): Promise<SpoonacularResult[]> {
  // Переводим русские ингредиенты на английский для Spoonacular
  const translated = translateIngredients(ingredients);

  const { data } = await axios.get<SpoonacularResult[]>(
    `${API_BASE}/recipes/findByIngredients`,
    {
      params: {
        ingredients: translated.join(","),
        number: limit,
        ranking: 1,
        apiKey: API_KEY,
      },
      timeout: AXIOS_TIMEOUT,
    }
  );
  return data;
}

// Получение деталей НЕСКОЛЬКИХ рецептов одним запросом (экономим API points)
export async function getRecipeDetailsBulk(
  ids: number[]
): Promise<Recipe[]> {
  if (ids.length === 0) return [];

  const { data } = await axios.get<SpoonacularDetail[]>(
    `${API_BASE}/recipes/informationBulk`,
    {
      params: {
        ids: ids.join(","),
        apiKey: API_KEY,
      },
      timeout: AXIOS_TIMEOUT,
    }
  );

  return data.map((item) => {
    const ingredients: Ingredient[] = item.extendedIngredients.map((ing) => ({
      name: ing.name,
      amount: ing.amount,
      unit: ing.unit,
    }));

    const steps: Step[] =
      item.analyzedInstructions[0]?.steps.map((s) => ({
        number: s.number,
        description: s.step,
      })) ?? [];

    return {
      id: String(item.id),
      title: item.title,
      image: item.image,
      readyInMinutes: item.readyInMinutes,
      servings: item.servings,
      ingredients,
      steps,
      source: "spoonacular" as const,
    };
  });
}

// Получение деталей одного рецепта (для страницы рецепта)
export async function getRecipeDetails(id: number): Promise<Recipe | null> {
  const results = await getRecipeDetailsBulk([id]);
  return results[0] ?? null;
}

// Поиск + загрузка деталей: 2 API-вызова вместо 7
export async function searchWithDetails(
  ingredients: string[],
  limit: number = 6
): Promise<Recipe[]> {
  // Проверяем кеш
  const cacheKey = [...ingredients].sort().join(",").toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }

  const results = await findRecipesByIngredients(ingredients, limit);
  const ids = results.map((r) => r.id);
  const recipes = await getRecipeDetailsBulk(ids);

  // Сохраняем в кеш
  cache.set(cacheKey, { data: recipes, expires: Date.now() + CACHE_TTL });

  // Чистим старые записи (не даём кешу расти бесконечно)
  if (cache.size > MAX_CACHE_SIZE) {
    const now = Date.now();
    for (const [key, val] of cache) {
      if (val.expires < now) cache.delete(key);
    }
    // Если после чистки всё ещё превышает лимит — удаляем самые старые
    if (cache.size > MAX_CACHE_SIZE) {
      const toDelete = cache.size - MAX_CACHE_SIZE;
      let deleted = 0;
      for (const key of cache.keys()) {
        if (deleted >= toDelete) break;
        cache.delete(key);
        deleted++;
      }
    }
  }

  return recipes;
}
