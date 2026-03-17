"use client";

import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-orange-500">
          🍽 Что приготовить?
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            href="/saved"
            className="text-sm text-gray-600 hover:text-orange-500 transition-colors font-medium"
          >
            Избранное
          </Link>
        </nav>
      </div>
    </header>
  );
}
