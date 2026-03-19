"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import RecipeSteps from "@/components/RecipeSteps";
import SaveButton from "@/components/SaveButton";
import { Recipe } from "@/lib/types";

export default function RecipeDetailPage() {
  const params = useParams();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = params.id as string;
    const controller = new AbortController();

    // Шаг 1: пробуем sessionStorage (быстрый путь — переход с карточки)
    try {
      const stored = sessionStorage.getItem(`recipe-${id}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Валидация структуры
        if (parsed && typeof parsed.title === "string" && Array.isArray(parsed.ingredients)) {
          setRecipe(parsed);
          setLoading(false);
          return;
        }
      }
    } catch {
      // sessionStorage недоступен — продолжаем к API
    }

    // Шаг 2: загружаем через API (прямой доступ по URL, обновление страницы, шаринг)
    const fetchRecipe = async () => {
      try {
        const res = await fetch(`/api/recipes/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Рецепт не найден");
        }
        const data = await res.json();
        setRecipe(data.recipe);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Не удалось загрузить рецепт");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchRecipe();
    return () => controller.abort();
  }, [params.id]);

  // Загрузка
  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex flex-col items-center justify-center min-h-[50vh]" role="status">
        <svg className="animate-spin h-10 w-10 mb-4 text-orange-500" viewBox="0 0 24 24" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <p className="text-gray-400">Загружаем рецепт...</p>
      </div>
    );
  }

  // Ошибка или не найден
  if (!recipe) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 text-center" role="alert">
        <p className="text-gray-500 text-lg">{error || "Рецепт не найден"}</p>
        <Link href="/" className="text-orange-500 hover:underline mt-4 inline-block">
          Вернуться на главную
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Навигация */}
      <Link href="/recipes" className="text-orange-500 hover:underline focus:outline-none focus:ring-2 focus:ring-orange-400 rounded px-1 text-sm">
        ← Назад к результатам
      </Link>

      {/* Заголовок и изображение */}
      <div className="space-y-4">
        {recipe.image && (
          <div className="relative h-72 rounded-2xl overflow-hidden">
            <Image
              src={recipe.image}
              alt={recipe.title}
              fill
              className="object-cover"
              priority
              unoptimized
            />
          </div>
        )}

        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{recipe.title}</h1>
            <div className="flex gap-4 mt-2 text-gray-500">
              <span>⏱ {recipe.readyInMinutes} мин</span>
              <span>👥 {recipe.servings} порций</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                recipe.source === "ai"
                  ? "bg-purple-100 text-purple-700"
                  : "bg-green-100 text-green-700"
              }`}>
                {recipe.source === "ai" ? "AI рецепт" : "Spoonacular"}
              </span>
            </div>
          </div>
          <SaveButton recipe={recipe} />
        </div>
      </div>

      {/* Ингредиенты */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold">Ингредиенты</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3">
          {recipe.ingredients.map((ing, i) => (
            <li
              key={`${ing.name}-${ing.amount}-${i}`}
              className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-100"
            >
              <span className="w-2 h-2 bg-orange-400 rounded-full flex-shrink-0" />
              <span>
                {ing.amount} {ing.unit && `${ing.unit} `}{ing.name}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Шаги */}
      <RecipeSteps steps={recipe.steps} />
    </div>
  );
}
