"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import RecipeCard from "@/components/RecipeCard";
import { Recipe } from "@/lib/types";
import Link from "next/link";

function RecipesContent() {
  const searchParams = useSearchParams();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = searchParams.get("q") || "";
  const ingredients = query.split(",").filter(Boolean);

  useEffect(() => {
    if (!ingredients.length) return;

    const controller = new AbortController();

    const fetchRecipes = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/recipes/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ingredients }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || `Ошибка сервера (${res.status})`);
        }

        const data = await res.json();
        setRecipes(data.recipes ?? []);
      } catch (err) {
        // Не показываем ошибку при отмене запроса
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Не удалось загрузить рецепты"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchRecipes();

    // Отменяем предыдущий запрос при смене query
    return () => controller.abort();
  }, [query]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Заголовок */}
      <div className="mb-8">
        <Link href="/" className="text-orange-500 hover:underline focus:outline-none focus:ring-2 focus:ring-orange-400 rounded px-1 text-sm mb-2 inline-block">
          ← Новый поиск
        </Link>
        <h1 className="text-3xl font-bold">Рецепты</h1>
        <p className="text-gray-600 mt-1">
          Ингредиенты: {ingredients.join(", ")}
        </p>
      </div>

      {/* Состояние загрузки */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400" role="status" aria-live="polite">
          <svg className="animate-spin h-10 w-10 mb-4 text-orange-500" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p>Ищем рецепты...</p>
        </div>
      )}

      {/* Ошибка */}
      {error && (
        <div className="text-center py-20" role="alert">
          <p className="text-red-500 text-lg">{error}</p>
          <Link href="/" className="text-orange-500 hover:underline mt-4 inline-block">
            Попробовать снова
          </Link>
        </div>
      )}

      {/* Результаты */}
      {!loading && !error && (
        <>
          {recipes.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-lg">Ничего не найдено</p>
              <p className="text-sm mt-2">Попробуйте другие ингредиенты</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function RecipesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20" role="status">
          <svg className="animate-spin h-10 w-10 text-orange-500" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      }
    >
      <RecipesContent />
    </Suspense>
  );
}
