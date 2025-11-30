"use client"

import type React from "react"
import { useState, useCallback, useEffect, useRef } from "react"
import { useChat } from "@/lib/chat-context"
import { useLanguage } from "@/lib/language-context"
import { NavigationBar } from "./navigation-bar"
import { ConversationPanel } from "./conversation-panel"
import { ChatInput } from "./chat-input"
import { processChatMessageAction } from "@/app/actions"

export const ChatPage: React.FC = () => {
  const { messages, addMessage, lastCity, setLastCity } = useChat()
  const { language } = useLanguage()
  const [isLoading, setIsLoading] = useState(false)
  // Default width: 450px for large screens (wider), 384px fallback
  const getDefaultWidth = () => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      return 450 // Wider default for large screens
    }
    return 384 // Fallback for smaller screens
  }
  const [sidebarWidth, setSidebarWidth] = useState(getDefaultWidth())
  const [isResizing, setIsResizing] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const resizeRef = useRef<HTMLDivElement>(null)
  const startXRef = useRef<number>(0)
  const startWidthRef = useRef<number>(getDefaultWidth())

  // Load saved width from localStorage on mount
  useEffect(() => {
    setIsMounted(true)
    const saved = localStorage.getItem("sidebarWidth")
    if (saved) {
      const width = Number.parseInt(saved, 10)
      if (width >= 300 && width <= 900) {
        setSidebarWidth(width)
        startWidthRef.current = width
      } else {
        // If saved width is invalid, use default based on screen size
        const defaultWidth = getDefaultWidth()
        setSidebarWidth(defaultWidth)
        startWidthRef.current = defaultWidth
      }
    } else {
      // No saved width, use default based on screen size
      const defaultWidth = getDefaultWidth()
      setSidebarWidth(defaultWidth)
      startWidthRef.current = defaultWidth
    }
  }, [])

  const handleSendMessage = useCallback(
    async (userMessage: string) => {
      // Add user message
      addMessage({
        content: userMessage,
        role: "user",
        originalLanguage: language,
      })

      setIsLoading(true)

      try {
        // Build conversation history for context
        const conversationHistory = messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        }))

        const response = await processChatMessageAction(userMessage, conversationHistory, language, lastCity)

        // Update last city if we found one
        const cityMatch = userMessage.match(/(?:in|at|weather in)\s+(\w+)/i)
        if (cityMatch) {
          setLastCity(cityMatch[1])
        }

        // Add assistant response
        addMessage({
          content: response.message,
          role: "assistant",
          weatherData: response.weatherData,
          recommendations: response.recommendations,
          originalLanguage: language,
        })
      } catch (error) {
        console.error("Error processing message:", error)
        addMessage({
          content: "Sorry, an error occurred. Please try again.",
          role: "assistant",
        })
      } finally {
        setIsLoading(false)
      }
    },
    [messages, addMessage, lastCity, setLastCity, language],
  )

  // Save width to localStorage
  useEffect(() => {
    localStorage.setItem("sidebarWidth", sidebarWidth.toString())
  }, [sidebarWidth])

  // Handle mouse down on resize handle
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
    startXRef.current = e.clientX
    startWidthRef.current = sidebarWidth
  }, [sidebarWidth])

  // Handle double click to reset width
  const handleDoubleClick = useCallback(() => {
    const defaultWidth = typeof window !== "undefined" && window.innerWidth >= 1024 ? 450 : 384
    setSidebarWidth(defaultWidth) // Reset to default based on screen size
    localStorage.setItem("sidebarWidth", defaultWidth.toString())
  }, [])

  // Handle mouse move for resizing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return

      const diff = startXRef.current - e.clientX // Reverse because sidebar is on right
      const newWidth = Math.max(350, Math.min(900, startWidthRef.current + diff)) // Min 350px, Max 900px (wider range for large screens)
      setSidebarWidth(newWidth)
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = "col-resize"
      document.body.style.userSelect = "none"
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
    }
  }, [isResizing])

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-900">
      <NavigationBar />
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden gap-0">
        <div className="flex-1 min-w-0 overflow-hidden">
          <ConversationPanel isLoading={isLoading} />
        </div>
        {/* Resize Handle and Sidebar Container */}
        <div
          className="relative w-full md:w-80 lg:flex-shrink-0 flex flex-col bg-slate-50 dark:bg-slate-800/50 border-t md:border-t-0 md:border-l dark:border-slate-700 border-slate-200 overflow-hidden"
          style={isMounted && typeof window !== "undefined" && window.innerWidth >= 1024 ? { width: `${sidebarWidth}px` } : undefined}
        >
          {/* Resize Handle - Only on desktop (lg+) */}
          {isMounted && typeof window !== "undefined" && window.innerWidth >= 1024 && (
            <div
              ref={resizeRef}
              onMouseDown={handleMouseDown}
              onDoubleClick={handleDoubleClick}
              className={`absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:w-2 hover:bg-purple-500 dark:hover:bg-purple-400 transition-all z-10 ${
                isResizing ? "w-2 bg-purple-500 dark:bg-purple-400" : "bg-transparent"
              }`}
              title="Double-click to reset width, drag to resize"
            />
          )}
          <div className="flex flex-col h-full p-3 sm:p-4 md:p-4 lg:p-6 overflow-hidden">
            <ChatInput onSubmit={handleSendMessage} isLoading={isLoading} />
          </div>
        </div>
      </div>
    </div>
  )
}
