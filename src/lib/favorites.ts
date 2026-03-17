import { Recipe } from "./types";

const STORAGE_KEY = "saved-recipes";

// Получить все сохранённые рецепты
export function getSavedRecipes(): Recipe[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

// Сохранить рецепт
export function saveRecipe(recipe: Recipe): void {
  const saved = getSavedRecipes();
  if (!saved.find((r) => r.id === recipe.id)) {
    saved.push(recipe);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }
}

// Удалить рецепт
export function removeRecipe(recipeId: string): void {
  const saved = getSavedRecipes().filter((r) => r.id !== recipeId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

// Проверить, сохранён ли рецепт
export function isRecipeSaved(recipeId: string): boolean {
  return getSavedRecipes().some((r) => r.id === recipeId);
}
