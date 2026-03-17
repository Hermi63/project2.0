import axios from "axios";
import { Recipe, Ingredient, Step } from "./types";

const API_BASE = "https://api.spoonacular.com";
const API_KEY = process.env.SPOONACULAR_API_KEY!;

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
  const { data } = await axios.get<SpoonacularResult[]>(
    `${API_BASE}/recipes/findByIngredients`,
    {
      params: {
        ingredients: ingredients.join(","),
        number: limit,
        ranking: 1, // Максимизировать использованные ингредиенты
        apiKey: API_KEY,
      },
    }
  );
  return data;
}

// Получение полных деталей рецепта
export async function getRecipeDetails(id: number): Promise<Recipe> {
  const { data } = await axios.get<SpoonacularDetail>(
    `${API_BASE}/recipes/${id}/information`,
    {
      params: { apiKey: API_KEY },
    }
  );

  const ingredients: Ingredient[] = data.extendedIngredients.map((ing) => ({
    name: ing.name,
    amount: ing.amount,
    unit: ing.unit,
  }));

  const steps: Step[] =
    data.analyzedInstructions[0]?.steps.map((s) => ({
      number: s.number,
      description: s.step,
    })) ?? [];

  return {
    id: String(data.id),
    title: data.title,
    image: data.image,
    readyInMinutes: data.readyInMinutes,
    servings: data.servings,
    ingredients,
    steps,
    source: "spoonacular",
  };
}

// Поиск + загрузка деталей в одном вызове
export async function searchWithDetails(
  ingredients: string[],
  limit: number = 6
): Promise<Recipe[]> {
  const results = await findRecipesByIngredients(ingredients, limit);
  const recipes = await Promise.all(
    results.map((r) => getRecipeDetails(r.id))
  );
  return recipes;
}
