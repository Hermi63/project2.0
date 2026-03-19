"use client";

import { useEffect, useState } from "react";
import RecipeCard from "@/components/RecipeCard";
import { Recipe } from "@/lib/types";
import { getSavedRecipes } from "@/lib/favorites";
import Link from "next/link";

export default function SavedPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setRecipes(getSavedRecipes());
    setLoaded(true);
  }, []);

  // Показываем скелетон вместо null (избегаем hydration mismatch)
  if (!loaded) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Избранное</h1>
          <p className="text-gray-600 mt-1">Ваши сохранённые рецепты</p>
        </div>
        <div className="flex justify-center py-20" role="status">
          <svg className="animate-spin h-10 w-10 text-orange-500" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Избранное</h1>
        <p className="text-gray-600 mt-1">Ваши сохранённые рецепты</p>
      </div>

      {recipes.length === 0 ? (
        <div className="text-center py-20 space-y-4">
          <p className="text-gray-400 text-lg">Пока пусто</p>
          <Link
            href="/"
            className="text-orange-500 hover:underline inline-block"
          >
            Найти рецепты
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
