"use client"

import type React from "react"
import { useLanguage } from "@/lib/language-context"

export const LoadingIndicator: React.FC = () => {
  const { t } = useLanguage()

  return (
    <div className="flex gap-3 mb-4">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
        <span className="text-white text-sm font-semibold">A</span>
      </div>
      <div className="flex items-center gap-2 px-4 py-3 rounded-2xl rounded-bl-none dark:bg-slate-800 bg-slate-100 border dark:border-slate-700 border-slate-200">
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }}></div>
          <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }}></div>
          <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }}></div>
        </div>
        <span className="text-sm dark:text-slate-300 text-slate-600 ml-2">{t("chat.thinking")}</span>
      </div>
    </div>
  )
}
