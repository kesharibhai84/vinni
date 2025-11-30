"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect } from "react"
import type { VoiceContextType } from "./types"

const VoiceContext = createContext<VoiceContextType | undefined>(undefined)

// Type assertion for browser API
type SpeechRecognitionType = typeof window.SpeechRecognition

export const VoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [interimTranscript, setInterimTranscript] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [language, setLanguage] = useState<"en" | "ja">("en")

  useEffect(() => {
    const savedLanguage = (localStorage.getItem("language") as "en" | "ja" | null) || "en"
    setLanguage(savedLanguage)
  }, [])

  const SpeechRecognition =
    typeof window !== "undefined" && (window.SpeechRecognition || (window as any).webkitSpeechRecognition)

  const errorMessages: Record<string, string> = {
    "en-microphone": "Microphone not found",
    "en-permission": "Microphone permission denied",
    "en-network": "Network error during speech recognition",
    "en-nospeech": "No speech detected",
    "ja-microphone": "マイクが見つかりません",
    "ja-permission": "マイク許可が拒否されました",
    "ja-network": "音声認識中にネットワークエラーが発生しました",
    "ja-nospeech": "音声が検出されません",
  }

  const startListening = useCallback(() => {
    if (!SpeechRecognition) {
      const key = `${language}-microphone`
      setError(errorMessages[key] || "Microphone not found")
      return
    }

    const recognition = new (SpeechRecognition as any)()
    recognition.language = language === "ja" ? "ja-JP" : "en-US"
    recognition.continuous = false
    recognition.interimResults = true

    recognition.onstart = () => {
      setIsListening(true)
      setError(null)
      setTranscript("")
      setInterimTranscript("")
    }

    recognition.onresult = (event: any) => {
      let interim = ""
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptSegment = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          setTranscript((prev) => prev + transcriptSegment)
        } else {
          interim += transcriptSegment
        }
      }
      setInterimTranscript(interim)
    }

    recognition.onerror = (event: any) => {
      let errorKey = "en-network"
      switch (event.error) {
        case "no-microphone":
          errorKey = `${language}-microphone`
          break
        case "permission-denied":
          errorKey = `${language}-permission`
          break
        case "network":
          errorKey = `${language}-network`
          break
        case "no-speech":
          errorKey = `${language}-nospeech`
          break
        default:
          errorKey = `${language}-network`
      }
      setError(errorMessages[errorKey] || event.error)
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
  }, [SpeechRecognition, language, errorMessages])

  const stopListening = useCallback(() => {
    if (SpeechRecognition) {
      setIsListening(false)
    }
  }, [SpeechRecognition])

  const resetTranscript = useCallback(() => {
    setTranscript("")
    setInterimTranscript("")
    setError(null)
  }, [])

  const value: VoiceContextType = {
    isListening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  }

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>
}

export const useVoice = () => {
  const context = useContext(VoiceContext)
  if (context === undefined) {
    throw new Error("useVoice must be used within a VoiceProvider")
  }
  return context
}
