"use client";

import { useState } from "react";
import { Recipe } from "@/lib/types";

interface Props {
  recipe: Recipe;
}

export default function SaveButton({ recipe }: Props) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/recipes/save", {
        method: saved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saved ? { recipeId: recipe.id } : { recipe }),
      });

      if (res.status === 401) {
        // Не авторизован — перенаправляем на вход
        window.location.href = "/api/auth/signin";
        return;
      }

      if (res.ok) {
        setSaved(!saved);
      }
    } catch {
      console.error("Ошибка сохранения");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSave}
      disabled={loading}
      className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
        saved
          ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
          : "bg-orange-500 text-white hover:bg-orange-600"
      } disabled:opacity-50`}
    >
      {loading ? "..." : saved ? "В избранном ✓" : "Сохранить"}
    </button>
  );
}
