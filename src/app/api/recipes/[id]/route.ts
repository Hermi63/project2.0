import { NextRequest, NextResponse } from "next/server";
import { getRecipeDetails } from "@/lib/spoonacular";

// GET /api/recipes/[id] — загрузка рецепта по ID (для прямого доступа / обновления страницы)
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // AI-рецепты не хранятся на сервере — только в sessionStorage клиента
  if (id.startsWith("ai-")) {
    return NextResponse.json(
      { error: "AI-рецепты доступны только из результатов поиска" },
      { status: 404 }
    );
  }

  const numericId = Number(id);
  if (!Number.isFinite(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  try {
    const recipe = await getRecipeDetails(numericId);
    if (!recipe) {
      return NextResponse.json(
        { error: "Рецепт не найден" },
        { status: 404 }
      );
    }
    return NextResponse.json({ recipe });
  } catch {
    return NextResponse.json(
      { error: "Ошибка загрузки рецепта" },
      { status: 500 }
    );
  }
}
