import { NextRequest, NextResponse } from "next/server";
import { searchWithDetails } from "@/lib/spoonacular";
import { generateRecipes } from "@/lib/claude";
import { Recipe } from "@/lib/types";
import { checkRateLimit } from "@/lib/rate-limit";

// Валидация ингредиентов
const MAX_INGREDIENTS = 15;
const MAX_INGREDIENT_LENGTH = 50;

function validateIngredients(raw: unknown): string[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  if (raw.length > MAX_INGREDIENTS) return null;

  const cleaned: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") return null;
    const trimmed = item.trim().slice(0, MAX_INGREDIENT_LENGTH);
    if (trimmed.length > 0) cleaned.push(trimmed);
  }

  return cleaned.length > 0 ? cleaned : null;
}

export async function POST(req: NextRequest) {
  try {
    // Rate limiting по IP
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const { allowed, remaining } = checkRateLimit(ip);

    if (!allowed) {
      return NextResponse.json(
        { error: "Слишком много запросов. Подождите минуту.", recipes: [] },
        {
          status: 429,
          headers: { "X-RateLimit-Remaining": String(remaining) },
        }
      );
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Невалидный формат запроса", recipes: [] },
        { status: 400 }
      );
    }
    const ingredients = validateIngredients(body.ingredients);

    if (!ingredients) {
      return NextResponse.json(
        { error: "Укажите от 1 до 15 ингредиентов (текст, макс 50 символов)", recipes: [] },
        { status: 400 }
      );
    }

    let recipes: Recipe[] = [];

    // Шаг 1: ищем в Spoonacular (с кешированием и bulk endpoint)
    try {
      recipes = await searchWithDetails(ingredients, 6);
    } catch (e) {
      console.error("Spoonacular API недоступен:", e instanceof Error ? e.message : e);
    }

    // Шаг 2: если рецептов < 3 — дополняем через Claude
    if (recipes.length < 3) {
      try {
        const aiRecipes = await generateRecipes(
          ingredients,
          3 - recipes.length
        );
        recipes = [...recipes, ...aiRecipes];
      } catch (e) {
        console.error("Claude API недоступен:", e instanceof Error ? e.message : e);
      }
    }

    return NextResponse.json(
      { recipes },
      { headers: { "X-RateLimit-Remaining": String(remaining) } }
    );
  } catch {
    return NextResponse.json(
      { error: "Ошибка сервера", recipes: [] },
      { status: 500 }
    );
  }
}
