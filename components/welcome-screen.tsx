"use client"

import type React from "react"
import { useLanguage } from "@/lib/language-context"

export const WelcomeScreen: React.FC = () => {
  const { t } = useLanguage()

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-96 text-center px-4">
      <div className="mb-6">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent mb-2">
          {t("chat.welcome")}
        </h1>
        <p className="text-lg dark:text-slate-400 text-slate-600 mt-4">{t("chat.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 max-w-2xl mt-8 w-full px-2">
        <div className="p-3 sm:p-4 rounded-xl dark:bg-slate-800 bg-slate-100 border dark:border-slate-700 border-slate-200 min-w-0">
          <div className="text-2xl mb-2">🌤️</div>
          <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-700 break-words overflow-wrap-anywhere">{t("welcome.weather")}</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl dark:bg-slate-800 bg-slate-100 border dark:border-slate-700 border-slate-200 min-w-0">
          <div className="text-2xl mb-2">🍽️</div>
          <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-700 break-words overflow-wrap-anywhere">{t("welcome.food")}</p>
        </div>
        <div className="p-3 sm:p-4 rounded-xl dark:bg-slate-800 bg-slate-100 border dark:border-slate-700 border-slate-200 min-w-0">
          <div className="text-2xl mb-2">⚽</div>
          <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-700 break-words overflow-wrap-anywhere leading-tight">{t("welcome.sports")}</p>
        </div>
      </div>
    </div>
  )
}
