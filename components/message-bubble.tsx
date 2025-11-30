"use client"

import type React from "react"
import type { Message } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"

interface MessageBubbleProps {
  message: Message
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const { language } = useLanguage()
  const isUser = message.role === "user"
  const timeStr = message.timestamp.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3 sm:mb-4 px-1 sm:px-2`}>
      <div className={`flex gap-2 sm:gap-3 max-w-[85%] sm:max-w-[75%] md:max-w-2xl w-full ${isUser ? "flex-row-reverse" : "flex-row"}`}>
        {/* Avatar */}
        <div
          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
            isUser ? "bg-blue-500" : "bg-gradient-to-br from-purple-500 to-indigo-600"
          }`}
        >
          <span className="text-white text-xs sm:text-sm font-semibold">{isUser ? "U" : "A"}</span>
        </div>

        {/* Message Content */}
        <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
          <div
            className={`px-3 py-2 sm:px-4 sm:py-3 rounded-2xl ${
              isUser
                ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-br-none"
                : "dark:bg-slate-800 dark:text-slate-100 bg-slate-100 text-slate-900 border dark:border-slate-700 border-slate-200 rounded-bl-none"
            }`}
          >
            <p className="text-xs sm:text-sm md:text-sm leading-relaxed break-words">{message.content}</p>
          </div>
          <span
            className={`text-xs mt-1 ${
              isUser ? "dark:text-slate-400 text-slate-500" : "dark:text-slate-500 text-slate-400"
            }`}
          >
            {timeStr}
          </span>
        </div>
      </div>
    </div>
  )
}
