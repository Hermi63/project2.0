import { Recipe } from "./types";

const STORAGE_KEY = "saved-recipes";

// Кеш для избежания повторного парсинга localStorage
let cachedRecipes: Recipe[] | null = null;
let cacheVersion = 0;

// Получить все сохранённые рецепты
export function getSavedRecipes(): Recipe[] {
  if (typeof window === "undefined") return [];
  if (cachedRecipes !== null) return cachedRecipes;

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    cachedRecipes = Array.isArray(parsed) ? parsed : [];
    return cachedRecipes;
  } catch {
    return [];
  }
}

// Сбросить кеш и обновить localStorage
function persist(recipes: Recipe[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    cachedRecipes = recipes;
    cacheVersion++;
  } catch {
    // localStorage переполнен или недоступен
  }
}

// Сохранить рецепт
export function saveRecipe(recipe: Recipe): void {
  const saved = getSavedRecipes();
  if (!saved.find((r) => r.id === recipe.id)) {
    persist([...saved, recipe]);
  }
}

// Удалить рецепт
export function removeRecipe(recipeId: string): void {
  const saved = getSavedRecipes().filter((r) => r.id !== recipeId);
  persist(saved);
}

// Проверить, сохранён ли рецепт (быстро, через кеш)
export function isRecipeSaved(recipeId: string): boolean {
  return getSavedRecipes().some((r) => r.id === recipeId);
}
