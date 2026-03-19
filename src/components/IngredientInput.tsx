"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import Fuse from "fuse.js";
import { INGREDIENTS_DB } from "@/lib/ingredients-db";

interface Props {
  onSearch: (ingredients: string[]) => void;
  isLoading: boolean;
}

// Fuzzy поиск по базе продуктов (порог 0.4 — допускает опечатки)
const fuse = new Fuse(INGREDIENTS_DB, {
  threshold: 0.4,
  distance: 100,
  minMatchCharLength: 2,
});

export default function IngredientInput({ onSearch, isLoading }: Props) {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Обновляем подсказки при вводе
  useEffect(() => {
    const trimmed = input.trim().toLowerCase();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Fuzzy поиск
    const results = fuse.search(trimmed, { limit: 6 });
    const filtered = results
      .map((r) => r.item)
      .filter((item) => !ingredients.includes(item));

    setSuggestions(filtered);
    setShowSuggestions(filtered.length > 0);
    setSelectedIndex(-1);
  }, [input, ingredients]);

  // Закрыть подсказки при клике вне
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addIngredient = (value?: string) => {
    const raw = (value ?? input).trim().toLowerCase();
    if (!raw) return;

    // Если нет точного совпадения — пробуем fuzzy коррекцию
    let final = raw;
    if (!INGREDIENTS_DB.includes(raw)) {
      const match = fuse.search(raw, { limit: 1 });
      if (match.length > 0 && match[0].score !== undefined && match[0].score < 0.3) {
        // Достаточно похоже — автокоррекция
        final = match[0].item;
      }
    }

    if (!ingredients.includes(final)) {
      setIngredients([...ingredients, final]);
    }
    setInput("");
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const selectSuggestion = (suggestion: string) => {
    addIngredient(suggestion);
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (showSuggestions && suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, -1));
        return;
      }
      if (e.key === "Enter" && selectedIndex >= 0) {
        e.preventDefault();
        selectSuggestion(suggestions[selectedIndex]);
        return;
      }
      if (e.key === "Escape") {
        setShowSuggestions(false);
        return;
      }
    }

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
      {/* Поле ввода с подсказками */}
      <div className="relative">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="Введите продукт..."
            aria-label="Введите название продукта"
            autoComplete="off"
            className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none text-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isLoading}
          />
          <button
            onClick={() => addIngredient()}
            disabled={!input.trim() || isLoading}
            aria-label="Добавить ингредиент"
            className="px-4 py-3 bg-orange-100 text-orange-700 rounded-xl font-medium hover:bg-orange-200 transition-colors disabled:opacity-50"
          >
            +
          </button>
        </div>

        {/* Выпадающий список подсказок */}
        {showSuggestions && (
          <div
            ref={suggestionsRef}
            className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
            role="listbox"
            aria-label="Подсказки продуктов"
          >
            {suggestions.map((suggestion, i) => (
              <button
                key={suggestion}
                onClick={() => selectSuggestion(suggestion)}
                onMouseEnter={() => setSelectedIndex(i)}
                role="option"
                aria-selected={i === selectedIndex}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                  i === selectedIndex
                    ? "bg-orange-50 text-orange-700"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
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
