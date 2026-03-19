"use client";

import { memo } from "react";
import { Step } from "@/lib/types";

interface Props {
  steps: Step[];
}

function RecipeSteps({ steps }: Props) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">Пошаговое приготовление</h2>

      <ol className="space-y-4">
        {steps.map((step, i) => (
          <li key={`step-${step.number}-${i}`} className="flex gap-4">
            {/* Номер шага */}
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-sm">
              {step.number}
            </div>

            {/* Описание */}
            <div className="flex-1 pt-1">
              <p className="text-gray-700 leading-relaxed">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default memo(RecipeSteps);
