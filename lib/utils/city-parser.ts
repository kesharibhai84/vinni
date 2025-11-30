// Utility functions for extracting city names from natural language

export const extractCity = (input: string): string | null => {
  const lowerInput = input.toLowerCase()

  // Simple patterns that work reliably
  const patterns = [
    // "weather in [city]" or "how's the weather in [city]"
    /(?:weather\s+(?:in|at|for)|in|at)\s+([A-Za-z\s]+?)(?:\s+(?:today|tomorrow|weather|forecast|now|this|next|on|\d)|$)/i,
    // "what's the weather in [city]"
    /(?:what's|what\s+is|how's|how\s+is).*?(?:weather|temp).*?(?:in|at|for)\s+([A-Za-z\s]+?)(?:\s+(?:today|tomorrow|now)|$)/i,
  ]

  for (const pattern of patterns) {
    const match = input.match(pattern)
    if (match && match[1]) {
      let city = match[1].trim()

      // Remove state codes (e.g., "Jabalpur MP" -> "Jabalpur")
      city = city.replace(/\s+[A-Z]{2}(?:\s|$)/i, "").trim()

      // Remove common words that shouldn't be part of city name
      const stopWords = ["today", "tomorrow", "weather", "is", "the", "a", "outside", "it", "right", "now"]
      const words = city.split(/\s+/)
      const filteredWords = words.filter((word) => !stopWords.includes(word.toLowerCase()))
      city = filteredWords.join(" ").trim()

      // Only return if we have a valid city name (at least 2 characters, no numbers)
      if (city.length >= 2 && !/\d/.test(city)) {
        return city
      }
    }
  }

  return null
}
