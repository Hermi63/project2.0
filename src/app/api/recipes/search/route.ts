import { NextRequest, NextResponse } from "next/server";
import { searchWithDetails } from "@/lib/spoonacular";
import { generateRecipes } from "@/lib/claude";
import { Recipe } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { ingredients } = (await req.json()) as { ingredients: string[] };

    if (!ingredients?.length) {
      return NextResponse.json(
        { error: "Укажите хотя бы один ингредиент" },
        { status: 400 }
      );
    }

    let recipes: Recipe[] = [];

    // Шаг 1: ищем в Spoonacular
    try {
      recipes = await searchWithDetails(ingredients, 6);
    } catch {
      // Spoonacular недоступен — продолжаем с AI
      console.error("Spoonacular API недоступен, используем только Claude");
    }

    // Шаг 2: если рецептов < 3 — дополняем через Claude
    if (recipes.length < 3) {
      try {
        const aiRecipes = await generateRecipes(
          ingredients,
          3 - recipes.length
        );
        recipes = [...recipes, ...aiRecipes];
      } catch {
        console.error("Claude API недоступен");
      }
    }

    return NextResponse.json({ recipes });
  } catch {
    return NextResponse.json(
      { error: "Ошибка сервера" },
      { status: 500 }
    );
  }
}
