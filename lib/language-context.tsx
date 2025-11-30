"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { LanguageContextType } from "./types"
import { translations } from "./translations"

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<"en" | "ja">("en")
  const [mounted, setMounted] = useState(false)

  // Initialize language from localStorage
  useEffect(() => {
    const savedLanguage = (localStorage.getItem("language") as "en" | "ja" | null) || "en"
    setLanguage(savedLanguage)
    setMounted(true)
  }, [])

  const toggleLanguage = () => {
    setLanguage((prev) => {
      const newValue = prev === "en" ? "ja" : "en"
      localStorage.setItem("language", newValue)
      return newValue
    })
  }

  const t = (key: string): string => {
    const translation = translations[language]?.[key as keyof typeof translations.en]
    return typeof translation === "string" ? translation : key
  }

  const value: LanguageContextType = {
    language,
    toggleLanguage,
    t,
  }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
