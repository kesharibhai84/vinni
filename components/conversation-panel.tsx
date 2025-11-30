"use client"

import React, { useEffect, useRef } from "react"
import { useChat } from "@/lib/chat-context"
import { MessageBubble } from "./message-bubble"
import { WelcomeScreen } from "./welcome-screen"
import { LoadingIndicator } from "./loading-indicator"
import { WeatherCard } from "./weather-card"

interface ConversationPanelProps {
  isLoading?: boolean
}

export const ConversationPanel: React.FC<ConversationPanelProps> = ({ isLoading = false }) => {
  const { messages } = useChat()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  return (
    <div className="flex flex-col h-full overflow-y-auto p-3 sm:p-4 md:p-4 lg:p-6 lg:px-8 xl:px-12 gap-3 sm:gap-4 md:border-r dark:md:border-slate-800 md:border-slate-200">
      <div className="max-w-4xl mx-auto w-full flex-shrink-0">
        {messages.length === 0 ? (
          <WelcomeScreen />
        ) : (
          <>
            {messages.map((message) => (
              <React.Fragment key={message.id}>
                <MessageBubble message={message} />
                {message.weatherData && (
                  <WeatherCard weatherData={message.weatherData} recommendations={message.recommendations} />
                )}
              </React.Fragment>
            ))}
          </>
        )}

        {isLoading && <LoadingIndicator />}

        <div ref={messagesEndRef} />
      </div>
    </div>
  )
}
