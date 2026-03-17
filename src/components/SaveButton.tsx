"use client";

import { useState, useEffect } from "react";
import { Recipe } from "@/lib/types";
import { saveRecipe, removeRecipe, isRecipeSaved } from "@/lib/favorites";

interface Props {
  recipe: Recipe;
}

export default function SaveButton({ recipe }: Props) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isRecipeSaved(recipe.id));
  }, [recipe.id]);

  const handleToggle = () => {
    if (saved) {
      removeRecipe(recipe.id);
    } else {
      saveRecipe(recipe);
    }
    setSaved(!saved);
  };

  return (
    <button
      onClick={handleToggle}
      className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
        saved
          ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
          : "bg-orange-500 text-white hover:bg-orange-600"
      }`}
    >
      {saved ? "В избранном ✓" : "Сохранить"}
    </button>
  );
}
