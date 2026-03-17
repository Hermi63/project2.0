import Anthropic from "@anthropic-ai/sdk";
import { Recipe } from "./types";

const client = new Anthropic();

// Генерация рецептов через Claude когда Spoonacular не нашёл достаточно
export async function generateRecipes(
  ingredients: string[],
  count: number = 3
): Promise<Recipe[]> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `Придумай ${count} простых рецептов (≤30 мин, ≤6 ингредиентов) из этих продуктов: ${ingredients.join(", ")}.

Ответь ТОЛЬКО валидным JSON массивом без markdown. Формат:
[
  {
    "title": "Название блюда",
    "readyInMinutes": 20,
    "servings": 2,
    "ingredients": [
      { "name": "яйца", "amount": 3, "unit": "шт" }
    ],
    "steps": [
      { "number": 1, "description": "Описание шага" }
    ]
  }
]`,
      },
    ],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";

  // Парсим JSON из ответа
  const parsed = JSON.parse(text);

  // Преобразуем в формат Recipe
  return parsed.map(
    (
      r: {
        title: string;
        readyInMinutes: number;
        servings: number;
        ingredients: { name: string; amount: number; unit: string }[];
        steps: { number: number; description: string }[];
      },
      i: number
    ) => ({
      id: `ai-${Date.now()}-${i}`,
      title: r.title,
      image: null,
      readyInMinutes: r.readyInMinutes,
      servings: r.servings,
      ingredients: r.ingredients,
      steps: r.steps,
      source: "ai" as const,
    })
  );
}
