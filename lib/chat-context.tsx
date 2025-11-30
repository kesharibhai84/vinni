"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import type { Message, ChatContextType } from "./types"
import { translateMessageContent } from "./utils/message-translator"
import { useLanguage } from "./language-context"

const ChatContext = createContext<ChatContextType | undefined>(undefined)

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [lastCity, setLastCity] = useState<string | null>(null)
  const { language } = useLanguage()

  const addMessage = useCallback((message: Omit<Message, "id" | "timestamp">) => {
    const newMessage: Message = {
      ...message,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      originalLanguage: message.originalLanguage || language,
      // Store original content when message is first created
      originalContent: message.originalContent || message.content,
    }
    setMessages((prev) => [...prev, newMessage])
  }, [language])

  // Translate messages when language changes
  useEffect(() => {
    setMessages((prev) =>
      prev.map((msg) => {
        // Helper to detect if content looks Japanese
        const looksJapanese = (text: string) => /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(text)
        const contentIsJapanese = looksJapanese(msg.content)
        const expectedIsJapanese = language === "ja"

        // If we're switching back to the original language and we have originalContent, restore it
        if (msg.originalLanguage && msg.originalLanguage === language && msg.originalContent) {
          if (msg.content !== msg.originalContent) {
            return {
              ...msg,
              content: msg.originalContent,
            }
          }
        }

        // Always translate if originalLanguage differs from current language
        if (msg.originalLanguage && msg.originalLanguage !== language) {
          // Translate the message
          const translated = translateMessageContent({ ...msg, role: msg.role }, language)
          // For user messages, always update even if translation didn't change content
          // (this ensures we try to translate even if pattern matching fails)
          if (msg.role === "user" || translated !== msg.content) {
            return {
              ...msg,
              content: translated,
              // Never overwrite originalContent - it should be set when message is first created
              // originalContent is already preserved from when the message was added
            }
          }
        }

        // If originalLanguage matches current language but content is in wrong language, translate
        // This handles the case where content was translated but originalLanguage wasn't updated
        if (msg.originalLanguage && msg.originalLanguage === language && contentIsJapanese !== expectedIsJapanese) {
          // Content doesn't match expected language, translate it
          const translated = translateMessageContent({ ...msg, role: msg.role }, language)
          if (translated !== msg.content) {
            return {
              ...msg,
              content: translated,
            }
          }
        }

        // For messages without originalLanguage (old messages), detect and translate
        if (!msg.originalLanguage) {
          const assumedOriginalLang = contentIsJapanese ? "ja" : "en"
          
          // For assistant messages with weather data, always translate based on current language
          if (msg.role === "assistant" && msg.weatherData) {
            return {
              ...msg,
              content: translateMessageContent({ ...msg, role: msg.role, originalLanguage: assumedOriginalLang }, language),
              originalLanguage: assumedOriginalLang,
            }
          }
          // For user messages, try to translate
          if (msg.role === "user") {
            const translated = translateMessageContent(
              { ...msg, role: msg.role, originalLanguage: assumedOriginalLang },
              language,
            )
            // Only update if translation changed the content or language differs
            if (translated !== msg.content || assumedOriginalLang !== language) {
              return {
                ...msg,
                content: translated,
                originalLanguage: assumedOriginalLang,
              }
            }
          }
        }
        return msg
      }),
    )
  }, [language])

  const clearMessages = useCallback(() => {
    setMessages([])
    setLastCity(null)
  }, [])

  const value: ChatContextType = {
    messages,
    addMessage,
    clearMessages,
    lastCity,
    setLastCity,
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export const useChat = () => {
  const context = useContext(ChatContext)
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider")
  }
  return context
}
