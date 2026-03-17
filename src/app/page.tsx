"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import IngredientInput from "@/components/IngredientInput";

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSearch = async (ingredients: string[]) => {
    setIsLoading(true);
    // Сохраняем ингредиенты в URL и переходим на страницу результатов
    const params = new URLSearchParams({
      q: ingredients.join(","),
    });
    router.push(`/recipes?${params.toString()}`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4">
      <div className="text-center space-y-6 max-w-2xl">
        {/* Hero */}
        <h1 className="text-5xl font-bold tracking-tight">
          Что <span className="text-orange-500">приготовить</span>?
        </h1>
        <p className="text-xl text-gray-500 max-w-lg mx-auto">
          Введите продукты, которые есть дома, и мы найдём простые рецепты за считанные секунды
        </p>

        {/* Ввод ингредиентов */}
        <div className="pt-4">
          <IngredientInput onSearch={handleSearch} isLoading={isLoading} />
        </div>

        {/* Подсказка */}
        <p className="text-sm text-gray-400">
          Например: яйца, сыр, помидоры, курица
        </p>
      </div>
    </div>
  );
}
