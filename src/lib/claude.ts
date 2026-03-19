import { GoogleGenerativeAI } from "@google/generative-ai";
import { Recipe } from "./types";

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.warn("GEMINI_API_KEY не установлен — AI генерация рецептов недоступна");
}

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

// Санитизация ингредиентов — убираем всё кроме букв, цифр, пробелов и дефисов
function sanitizeIngredient(s: string): string {
  return s.replace(/[^\p{L}\p{N}\s\-]/gu, "").trim();
}

// Генерация рецептов через Gemini когда Spoonacular не нашёл достаточно
export async function generateRecipes(
  ingredients: string[],
  count: number = 3
): Promise<Recipe[]> {
  if (!genAI) return [];

  const sanitized = ingredients.map(sanitizeIngredient).filter(Boolean);
  if (sanitized.length === 0) return [];

  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const prompt = `Ты — кулинарный помощник. Придумай ${count} простых рецептов из этих продуктов: ${sanitized.join(", ")}.

Правила:
- Отвечай ТОЛЬКО валидным JSON массивом, без markdown и пояснений
- Используй только указанные ингредиенты + базовые (соль, перец, масло, вода)
- Рецепты должны быть простыми: ≤30 мин, ≤6 ингредиентов
- Названия и описания на русском языке

Формат JSON:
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
]`;

  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: 2048,
        temperature: 0.7,
      },
    });

    const text = result.response.text();

    // Безопасный парсинг JSON
    let parsed: unknown;
    try {
      const cleaned = text.replace(/^```json?\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("Gemini вернул невалидный JSON:", text.slice(0, 200));
      return [];
    }

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (r: Record<string, unknown>) =>
          typeof r.title === "string" &&
          Array.isArray(r.ingredients) &&
          r.ingredients.length > 0 &&
          Array.isArray(r.steps) &&
          r.steps.length > 0
      )
      .map(
        (
          r: {
            title: string;
            readyInMinutes?: number;
            servings?: number;
            ingredients: { name: string; amount: number; unit: string }[];
            steps: { number: number; description: string }[];
          },
        ) => ({
          id: `ai-${crypto.randomUUID()}`,
          title: String(r.title).slice(0, 100),
          image: null,
          readyInMinutes: Math.min(Math.max(Number(r.readyInMinutes) || 20, 5), 180),
          servings: Math.min(Math.max(Number(r.servings) || 2, 1), 20),
          ingredients: r.ingredients.slice(0, 20),
          steps: r.steps.slice(0, 30),
          source: "ai" as const,
        })
      );
  } catch (error) {
    console.error("Gemini API ошибка:", error instanceof Error ? error.message : error);
    return [];
  }
}
