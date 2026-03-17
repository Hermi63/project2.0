// Унифицированный тип рецепта для всего приложения
export interface Recipe {
  id: string;
  title: string;
  image: string | null;
  readyInMinutes: number;
  servings: number;
  ingredients: Ingredient[];
  steps: Step[];
  source: "spoonacular" | "ai";
}

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
}

export interface Step {
  number: number;
  description: string;
  image?: string;
}
