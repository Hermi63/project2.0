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

  useEffect(() => {
    // Рецепт хранится в sessionStorage после поиска
    const stored = sessionStorage.getItem(`recipe-${params.id}`);
    if (stored) {
      setRecipe(JSON.parse(stored));
    }
  }, [params.id]);

  if (!recipe) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500 text-lg">Рецепт не найден</p>
        <Link href="/" className="text-orange-500 hover:underline mt-4 inline-block">
          Вернуться на главную
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      {/* Навигация */}
      <Link href="/recipes" className="text-orange-500 hover:underline text-sm">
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
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {recipe.ingredients.map((ing, i) => (
            <li
              key={i}
              className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-100"
            >
              <span className="w-2 h-2 bg-orange-400 rounded-full flex-shrink-0" />
              <span>
                {ing.amount} {ing.unit} {ing.name}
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
