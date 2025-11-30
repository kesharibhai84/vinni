"use client"

import type React from "react"
import { useLanguage } from "@/lib/language-context"
import { useTheme } from "@/lib/theme-context"
import { useChat } from "@/lib/chat-context"

export const NavigationBar: React.FC = () => {
  const { t, language, toggleLanguage } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const { clearMessages } = useChat()

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b dark:border-slate-800 border-slate-200">
      <div className="px-4 md:px-6 lg:px-8 xl:px-12 py-3 sm:py-4 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo and Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-base sm:text-lg">M</span>
          </div>
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent truncate">
            {t("nav.title")}
          </h1>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 md:gap-4">
          {/* Clear Button */}
          <button
            onClick={clearMessages}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            title={t("nav.clear")}
            aria-label={t("nav.clear")}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>

          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors font-semibold text-sm dark:text-slate-300 text-slate-700"
            title={t("nav.language")}
            aria-label={t("nav.language")}
          >
            {language === "en" ? "EN" : "JA"}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            title={t("nav.theme")}
            aria-label={t("nav.theme")}
          >
            {isDark ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 18a6 6 0 100-12 6 6 0 000 12zM12 2v4m0 12v4M4.22 4.22l2.83 2.83m7.9 7.9l2.83 2.83M2 12h4m12 0h4M4.22 19.78l2.83-2.83m7.9-7.9l2.83-2.83" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </nav>
  )
}
