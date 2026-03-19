"use client";

import { useState, useEffect, useRef } from "react";
import { Recipe } from "@/lib/types";
import { saveRecipe, removeRecipe, isRecipeSaved } from "@/lib/favorites";

interface Props {
  recipe: Recipe;
}

export default function SaveButton({ recipe }: Props) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSaved(isRecipeSaved(recipe.id));
    // Cleanup таймера при размонтировании
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [recipe.id]);

  const handleToggle = () => {
    if (busy) return;
    setBusy(true);
    if (saved) {
      removeRecipe(recipe.id);
    } else {
      saveRecipe(recipe);
    }
    setSaved(!saved);
    timerRef.current = setTimeout(() => setBusy(false), 300);
  };

  return (
    <button
      onClick={handleToggle}
      aria-label={saved ? "Убрать из избранного" : "Сохранить в избранное"}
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
