import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Recipe } from "@/lib/types";

// Сохранение рецепта в избранное
export async function POST(req: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Необходимо войти в аккаунт" },
      { status: 401 }
    );
  }

  try {
    const { recipe } = (await req.json()) as { recipe: Recipe };

    const saved = await prisma.savedRecipe.upsert({
      where: {
        userId_recipeId: {
          userId: session.user.id,
          recipeId: recipe.id,
        },
      },
      update: {},
      create: {
        userId: session.user.id,
        recipeId: recipe.id,
        title: recipe.title,
        image: recipe.image,
        readyInMin: recipe.readyInMinutes,
        data: JSON.parse(JSON.stringify(recipe)),
      },
    });

    return NextResponse.json({ saved });
  } catch {
    return NextResponse.json(
      { error: "Ошибка сохранения" },
      { status: 500 }
    );
  }
}

// Удаление из избранного
export async function DELETE(req: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Необходимо войти в аккаунт" },
      { status: 401 }
    );
  }

  try {
    const { recipeId } = (await req.json()) as { recipeId: string };

    await prisma.savedRecipe.delete({
      where: {
        userId_recipeId: {
          userId: session.user.id,
          recipeId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Ошибка удаления" },
      { status: 500 }
    );
  }
}
