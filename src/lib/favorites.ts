import { Recipe } from "./types";

const STORAGE_KEY = "saved-recipes";

// Получить все сохранённые рецепты
export function getSavedRecipes(): Recipe[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // localStorage недоступен или данные повреждены
    return [];
  }
}

// Сохранить рецепт
export function saveRecipe(recipe: Recipe): void {
  try {
    const saved = getSavedRecipes();
    if (!saved.find((r) => r.id === recipe.id)) {
      saved.push(recipe);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    }
  } catch {
    // localStorage переполнен или недоступен — молча пропускаем
  }
}

// Удалить рецепт
export function removeRecipe(recipeId: string): void {
  try {
    const saved = getSavedRecipes().filter((r) => r.id !== recipeId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // localStorage недоступен
  }
}

// Проверить, сохранён ли рецепт
export function isRecipeSaved(recipeId: string): boolean {
  return getSavedRecipes().some((r) => r.id === recipeId);
}
