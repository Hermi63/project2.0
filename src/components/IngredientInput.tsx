"use client";

import { useState, KeyboardEvent } from "react";

interface Props {
  onSearch: (ingredients: string[]) => void;
  isLoading: boolean;
}

export default function IngredientInput({ onSearch, isLoading }: Props) {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [input, setInput] = useState("");

  const addIngredient = () => {
    const trimmed = input.trim().toLowerCase();
    if (trimmed && !ingredients.includes(trimmed)) {
      setIngredients([...ingredients, trimmed]);
      setInput("");
    }
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addIngredient();
    }
  };

  const handleSearch = () => {
    if (ingredients.length > 0) {
      onSearch(ingredients);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      {/* Поле ввода */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Введите продукт..."
          aria-label="Введите название продукта"
          className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none text-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          disabled={isLoading}
        />
        <button
          onClick={addIngredient}
          disabled={!input.trim() || isLoading}
          aria-label="Добавить ингредиент"
          className="px-4 py-3 bg-orange-100 text-orange-700 rounded-xl font-medium hover:bg-orange-200 transition-colors disabled:opacity-50"
        >
          +
        </button>
      </div>

      {/* Теги ингредиентов */}
      {ingredients.length > 0 && (
        <div className="flex flex-wrap gap-2" role="list" aria-label="Выбранные ингредиенты">
          {ingredients.map((ing, i) => (
            <span
              key={`${ing}-${i}`}
              role="listitem"
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-50 text-orange-800 rounded-full text-sm font-medium"
            >
              {ing}
              <button
                onClick={() => removeIngredient(i)}
                aria-label={`Удалить ${ing}`}
                className="ml-1 hover:text-orange-950 text-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400 rounded"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Кнопка поиска */}
      <button
        onClick={handleSearch}
        disabled={ingredients.length === 0 || isLoading}
        className="w-full py-3.5 bg-orange-500 text-white rounded-xl font-semibold text-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <span className="inline-flex items-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Ищем рецепты...
          </span>
        ) : (
          "Найти рецепты"
        )}
      </button>
    </div>
  );
}
