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

  if (!loaded) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Избранное</h1>
        <p className="text-gray-500 mt-1">Ваши сохранённые рецепты</p>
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
