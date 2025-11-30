"use client"

import React, { useState, useEffect } from "react"
import { useLanguage } from "@/lib/language-context"
import { useVoice } from "@/lib/voice-context"
import { generateAISuggestions } from "@/app/actions"

interface ChatInputProps {
  onSubmit: (message: string) => Promise<void>
  isLoading?: boolean
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSubmit, isLoading = false }) => {
  const [input, setInput] = useState("")
  const [customSuggestions, setCustomSuggestions] = useState<string[]>([])
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false)
  const { t, language } = useLanguage()
  const { isListening, transcript, interimTranscript, startListening, error } = useVoice()

  // Load custom suggestions from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("customSuggestions")
    if (saved) {
      try {
        setCustomSuggestions(JSON.parse(saved))
      } catch (e) {
        console.error("Failed to load custom suggestions", e)
      }
    }
  }, [])

  // Save custom suggestions to localStorage
  const saveCustomSuggestions = (suggestions: string[]) => {
    setCustomSuggestions(suggestions)
    localStorage.setItem("customSuggestions", JSON.stringify(suggestions))
  }

  // Update input when voice transcription updates
  React.useEffect(() => {
    if (transcript) {
      setInput(transcript)
    }
  }, [transcript])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const message = input.trim()
    setInput("")
    await onSubmit(message)
  }

  const handleVoiceClick = () => {
    if (isListening) {
      // Stop listening
      setInput((prev) => (prev + " " + (interimTranscript || transcript)).trim())
    } else {
      // Start listening
      setInput("")
      startListening()
    }
  }

  const handleSuggestionClick = async (suggestion: string) => {
    if (isLoading) return
    setInput("")
    await onSubmit(suggestion)
  }

  // Default suggestions based on current language
  const defaultSuggestions = [
    t("chat.suggestion.tokyo"),
    t("chat.suggestion.newyork"),
    t("chat.suggestion.london"),
    t("chat.suggestion.today"),
  ]

  const handleGenerateAISuggestions = async () => {
    if (isGeneratingSuggestions || isLoading) return

    setIsGeneratingSuggestions(true)
    try {
      const allExistingSuggestions = [...defaultSuggestions, ...customSuggestions]
      // Pass existing suggestions to AI so it can avoid duplicates
      const aiSuggestions = await generateAISuggestions(language, allExistingSuggestions)
      
      // Add new AI suggestions that don't already exist (case-insensitive check)
      const newSuggestions = aiSuggestions.filter(
        (suggestion) => {
          const trimmed = suggestion.trim()
          if (!trimmed) return false
          const lowerTrimmed = trimmed.toLowerCase()
          return !allExistingSuggestions.some((existing) => existing.trim().toLowerCase() === lowerTrimmed)
        },
      )
      
      if (newSuggestions.length > 0) {
        saveCustomSuggestions([...customSuggestions, ...newSuggestions])
      } else {
        // If all suggestions are duplicates, try one more time with existing suggestions context
        console.log("All suggestions were duplicates, retrying with context...")
        const retrySuggestions = await generateAISuggestions(language, allExistingSuggestions)
        const retryNew = retrySuggestions.filter(
          (suggestion) => {
            const trimmed = suggestion.trim()
            if (!trimmed) return false
            const lowerTrimmed = trimmed.toLowerCase()
            return !allExistingSuggestions.some((existing) => existing.trim().toLowerCase() === lowerTrimmed)
          },
        )
        if (retryNew.length > 0) {
          saveCustomSuggestions([...customSuggestions, ...retryNew])
        } else {
          // If still no new suggestions, add at least one fallback
          const fallbackCity = language === "ja" ? "シンガポールの天気" : "Weather in Singapore"
          if (!allExistingSuggestions.some((existing) => existing.toLowerCase().includes("singapore") || existing.toLowerCase().includes("シンガポール"))) {
            saveCustomSuggestions([...customSuggestions, fallbackCity])
          }
        }
      }
    } catch (error) {
      console.error("Failed to generate AI suggestions:", error)
    } finally {
      setIsGeneratingSuggestions(false)
    }
  }

  const handleRemoveSuggestion = (suggestionToRemove: string) => {
    saveCustomSuggestions(customSuggestions.filter((s) => s !== suggestionToRemove))
  }

  // Combine default and custom suggestions
  const allSuggestions = [...defaultSuggestions, ...customSuggestions]

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full">
      {/* Header Text - At Top */}
      <div className="flex flex-col gap-1 mb-3 sm:mb-4">
        <h2 className="text-lg sm:text-xl md:text-xl lg:text-2xl font-bold dark:text-slate-100 text-slate-900">
          {t("chat.askAnything")}
        </h2>
        <p className="text-xs sm:text-sm md:text-sm dark:text-slate-400 text-slate-600">
          {t("chat.askAnythingSubtitle")}
        </p>
        <div className="w-full h-px bg-slate-300 dark:bg-slate-700 mt-2"></div>
      </div>

      {/* Spacer to push content to bottom */}
      <div className="flex-1"></div>

      {/* Input Suggestions - At Bottom */}
      <div className="flex flex-col gap-4 mt-auto">
      <div className="flex flex-wrap gap-1.5 sm:gap-2 items-center">
        {allSuggestions.map((suggestion, index) => (
          <div key={index} className="relative group">
            <button
              type="button"
              onClick={() => handleSuggestionClick(suggestion)}
              disabled={isLoading || isListening}
              className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm md:text-xs lg:text-sm font-medium rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-slate-300 dark:border-slate-600 touch-manipulation"
            >
              {suggestion}
            </button>
            {/* Remove button for custom suggestions */}
            {customSuggestions.includes(suggestion) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  handleRemoveSuggestion(suggestion)
                }}
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 hover:bg-red-600 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                title={t("chat.suggestion.remove")}
              >
                ×
              </button>
            )}
          </div>
        ))}
        {/* Generate AI Suggestions Button */}
        <button
          type="button"
          onClick={handleGenerateAISuggestions}
          disabled={isLoading || isListening || isGeneratingSuggestions}
          className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm md:text-xs lg:text-sm font-medium rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-purple-300 dark:border-purple-700 flex items-center gap-1.5 touch-manipulation"
        >
          {isGeneratingSuggestions ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              {language === "ja" ? "生成中..." : "Generating..."}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              {t("chat.suggestion.add")}
            </>
          )}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-4 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Voice Feedback */}
      {isListening && (
        <div className="flex items-center gap-3 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
          <span className="text-sm text-blue-700 dark:text-blue-300">{t("voice.listening")}</span>
        </div>
      )}

      {/* Input Container */}
      <div className="flex gap-2 sm:gap-3">
        <div className="flex-1 flex gap-1.5 sm:gap-2 items-end bg-slate-100 dark:bg-slate-800 border dark:border-slate-700 border-slate-300 rounded-xl p-2 sm:p-3 focus-within:ring-2 focus-within:ring-purple-500/50">
          <textarea
            key={language}
            value={input || interimTranscript}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("chat.placeholder")}
            disabled={isLoading || isListening}
            rows={1}
            className="flex-1 bg-transparent dark:text-slate-100 text-slate-900 placeholder-slate-500 dark:placeholder-slate-400 outline-none resize-none max-h-24"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
          />

          {/* Voice Button */}
          <button
            type="button"
            onClick={handleVoiceClick}
            disabled={isLoading}
            className={`p-1.5 sm:p-2 rounded-lg transition-colors flex-shrink-0 touch-manipulation ${
              isListening
                ? "bg-red-500 hover:bg-red-600 text-white animate-pulse"
                : "bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            title={isListening ? "Stop listening" : "Start voice input"}
            aria-label={isListening ? "Stop listening" : "Start voice input"}
          >
            {isListening ? (
              // Stop/Recording icon when listening
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            ) : (
              // Microphone icon when not listening
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            )}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all flex-shrink-0 touch-manipulation"
            title={t("chat.send")}
            aria-label={t("chat.send")}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M16.6915026,12.4744748 L3.50612381,13.2599618 C3.19218622,13.2599618 3.03521743,13.4170592 3.03521743,13.5741566 L1.15159189,20.0151496 C0.8376543,20.8006365 0.99,21.89 1.77946707,22.52 C2.41,22.99 3.50612381,23.1 4.13399899,22.8429026 L21.714504,14.0454487 C22.6563168,13.5741566 23.1272231,12.6315722 22.9702544,11.6889879 L4.13399899,1.16346272 C3.34915502,0.9 2.40734225,1.00636533 1.77946707,1.4776575 C0.994623095,2.10604706 0.837654326,3.0486314 1.15159189,3.99101575 L3.03521743,10.4320088 C3.03521743,10.5891061 3.34915502,10.7462035 3.50612381,10.7462035 L16.6915026,11.5316905 C16.6915026,11.5316905 17.1624089,11.5316905 17.1624089,12.0029827 C17.1624089,12.4744748 16.6915026,12.4744748 16.6915026,12.4744748 Z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Shift + Enter for new line</div>
      </div>
    </form>
  )
}
