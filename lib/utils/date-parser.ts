// Utility functions for parsing dates from natural language

export const parseDate = (input: string, language: "en" | "ja"): Date | null => {
  if (!input) return null

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (language === "en") {
    const lowerInput = input.toLowerCase()

    // Today
    if (lowerInput.includes("today")) return today
    if (lowerInput.includes("now")) return today

    // Tomorrow
    if (lowerInput.includes("tomorrow")) return tomorrow

    // Week-based
    const dayMatch = lowerInput.match(/next\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i)
    if (dayMatch) {
      const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
      const dayIndex = days.indexOf(dayMatch[1].toLowerCase())
      const nextDay = new Date(today)
      nextDay.setDate(nextDay.getDate() + ((dayIndex + 7 - today.getDay()) % 7 || 7))
      return nextDay
    }

    // Month-Day format (e.g., "December 25", "Jan 1")
    const monthDayMatch = input.match(/(\w+)\s+(\d{1,2})/)
    if (monthDayMatch) {
      const monthNames = [
        "january",
        "february",
        "march",
        "april",
        "may",
        "june",
        "july",
        "august",
        "september",
        "october",
        "november",
        "december",
      ]
      const month = monthNames.indexOf(monthDayMatch[1].toLowerCase())
      if (month !== -1) {
        const day = Number.parseInt(monthDayMatch[2], 10)
        const date = new Date(today.getFullYear(), month, day)
        return date
      }
    }
  } else if (language === "ja") {
    // Japanese date parsing
    if (input.includes("今日") || input.includes("きょう")) return today
    if (input.includes("明日") || input.includes("あした")) return tomorrow

    // Japanese month-day format (e.g., "1月1日", "12月25日")
    const japaneseMonthDayMatch = input.match(/(\d{1,2})月(\d{1,2})日?/)
    if (japaneseMonthDayMatch) {
      const month = Number.parseInt(japaneseMonthDayMatch[1], 10) - 1
      const day = Number.parseInt(japaneseMonthDayMatch[2], 10)
      const date = new Date(today.getFullYear(), month, day)
      return date
    }
  }

  return null
}

export const formatDate = (date: Date, language: "en" | "ja"): string => {
  if (language === "en") {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
  } else {
    return date.toLocaleDateString("ja-JP", {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
  }
}
