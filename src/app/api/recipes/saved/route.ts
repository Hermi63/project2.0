import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Получение списка сохранённых рецептов
export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Необходимо войти в аккаунт" },
      { status: 401 }
    );
  }

  try {
    const saved = await prisma.savedRecipe.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    // Возвращаем полные данные рецептов из JSON поля
    const recipes = saved.map((s) => s.data);

    return NextResponse.json({ recipes });
  } catch {
    return NextResponse.json(
      { error: "Ошибка загрузки" },
      { status: 500 }
    );
  }
}
