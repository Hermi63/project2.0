"use client";

import { useEffect, useState } from "react";
import RecipeCard from "@/components/RecipeCard";
import { Recipe } from "@/lib/types";
import Link from "next/link";

export default function SavedPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const res = await fetch("/api/recipes/saved");

        if (res.status === 401) {
          setError("Войдите в аккаунт, чтобы увидеть избранное");
          return;
        }

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setRecipes(data.recipes);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Ошибка загрузки"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSaved();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Избранное</h1>
        <p className="text-gray-500 mt-1">Ваши сохранённые рецепты</p>
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <svg className="animate-spin h-10 w-10 text-orange-500" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      )}

      {error && (
        <div className="text-center py-20 space-y-4">
          <p className="text-gray-500 text-lg">{error}</p>
          <Link
            href="/api/auth/signin"
            className="inline-block px-6 py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-colors"
          >
            Войти
          </Link>
        </div>
      )}

      {!loading && !error && recipes.length === 0 && (
        <div className="text-center py-20 space-y-4">
          <p className="text-gray-400 text-lg">Пока пусто</p>
          <Link
            href="/"
            className="text-orange-500 hover:underline inline-block"
          >
            Найти рецепты
          </Link>
        </div>
      )}

      {!loading && !error && recipes.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
