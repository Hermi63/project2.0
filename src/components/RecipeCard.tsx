"use client";

import { memo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Recipe } from "@/lib/types";

interface Props {
  recipe: Recipe;
}

function RecipeCard({ recipe }: Props) {
  const [imgError, setImgError] = useState(false);

  const handleClick = () => {
    try {
      sessionStorage.setItem(`recipe-${recipe.id}`, JSON.stringify(recipe));
    } catch {
      // sessionStorage недоступен или переполнен — страница загрузит через API
    }
  };

  return (
    <Link
      href={`/recipes/${encodeURIComponent(recipe.id)}`}
      onClick={handleClick}
      aria-label={`Рецепт: ${recipe.title}`}
      className="group block bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden border border-gray-100"
    >
      {/* Изображение */}
      <div className="relative h-48 bg-gray-100">
        {recipe.image && !imgError ? (
          <Image
            src={recipe.image}
            alt={recipe.title}
            fill
            className="object-cover md:group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onError={() => setImgError(true)}
            unoptimized
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-300 text-5xl">
            🍳
          </div>
        )}

        {/* Бейдж источника */}
        <span
          className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium ${
            recipe.source === "ai"
              ? "bg-purple-100 text-purple-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {recipe.source === "ai" ? "AI" : "Spoonacular"}
        </span>
      </div>

      {/* Контент */}
      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-orange-600 transition-colors">
          {recipe.title}
        </h3>

        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            ⏱ {recipe.readyInMinutes} мин
          </span>
          <span className="flex items-center gap-1">
            👥 {recipe.servings} порц.
          </span>
          <span className="flex items-center gap-1">
            📝 {recipe.steps.length} шагов
          </span>
        </div>
      </div>
    </Link>
  );
}

export default memo(RecipeCard);
