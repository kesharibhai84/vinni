// Utility to translate weather messages between languages

import type { WeatherData } from "../types"
import { formatDate } from "./date-parser"
import { extractCity } from "./city-parser"

/**
 * Formats a weather message in the specified language
 */
export function formatWeatherMessage(weatherData: WeatherData, language: "en" | "ja"): string {
  const formattedDate = formatDate(weatherData.date, language)

  if (language === "en") {
    return `The weather in ${weatherData.city}, ${weatherData.country} on ${formattedDate} is ${weatherData.condition} with a temperature of ${weatherData.temperature}°C (feels like ${weatherData.feelsLike}°C). Humidity is ${weatherData.humidity}% and wind speed is ${weatherData.windSpeed} km/h.`
  } else {
    return `${formattedDate}の${weatherData.city}、${weatherData.country}の天気は${weatherData.condition}で、気温は${weatherData.temperature}°C（体感気温${weatherData.feelsLike}°C）です。湿度は${weatherData.humidity}%、風速は${weatherData.windSpeed}km/hです。`
  }
}

/**
 * Translates user input messages (weather queries) between languages
 */
export function translateUserMessage(content: string, fromLanguage: "en" | "ja", toLanguage: "en" | "ja"): string {
  if (fromLanguage === toLanguage) return content

  const trimmedContent = content.trim()
  const lowerContent = trimmedContent.toLowerCase()
  const city = extractCity(trimmedContent)

  // English to Japanese translations
  if (fromLanguage === "en" && toLanguage === "ja") {
    // Extract city name from various patterns
    let extractedCity = city
    
    // If extractCity didn't work, try to extract manually
    if (!extractedCity) {
      // Pattern: "weather in [city]" or "weather at [city]"
      const weatherInMatch = lowerContent.match(/weather\s+(?:in|at|for)\s+([a-z\s]+?)(?:\s|$|today|tomorrow)/i)
      if (weatherInMatch && weatherInMatch[1]) {
        extractedCity = weatherInMatch[1].trim()
      }
      // Pattern: "how's the weather in [city]"
      const howsMatch = lowerContent.match(/how'?s?\s+(?:the\s+)?weather\s+(?:in|at|for)\s+([a-z\s]+?)(?:\s|$)/i)
      if (howsMatch && howsMatch[1]) {
        extractedCity = howsMatch[1].trim()
      }
    }

    if (extractedCity) {
      // "How's the weather in [city]" or "How is the weather in [city]"
      if (lowerContent.match(/how'?s?\s+(?:the\s+)?weather\s+(?:in|at|for)\s+/i)) {
        return `${extractedCity}の天気はどうですか`
      }
      // "What's the weather in [city]" or "What is the weather in [city]"
      if (lowerContent.match(/what'?s?\s+(?:the\s+)?weather\s+(?:in|at|for)\s+/i)) {
        return `${extractedCity}の天気は何ですか`
      }
      // "Tell me about the weather in [city]"
      if (lowerContent.match(/tell\s+me\s+(?:about\s+)?(?:the\s+)?weather\s+(?:in|at|for)\s+/i)) {
        return `${extractedCity}の天気について教えてください`
      }
      // "Show me weather for [city]"
      if (lowerContent.match(/show\s+me\s+weather\s+(?:for|in|at)\s+/i)) {
        return `${extractedCity}の天気を見せてください`
      }
      // "Weather in [city]" or "weather in [city]"
      if (lowerContent.match(/^(?:the\s+)?weather\s+(?:in|at|for)\s+/i)) {
        return `${extractedCity}の天気`
      }
      // Generic pattern: contains "weather" and we found a city
      if (lowerContent.includes("weather")) {
        return `${extractedCity}の天気`
      }
    }
  }

  // Japanese to English translations
  if (fromLanguage === "ja" && toLanguage === "en") {
    // Use trimmed content for pattern matching
    const trimmed = trimmedContent
    
    // Extract city name from Japanese patterns
    // Pattern: "[city]の天気はどうですか" or "[city]の天気は何ですか"
    const pattern1 = trimmed.match(/^(.+?)の天気は(?:どう|何)ですか?$/)
    if (pattern1 && pattern1[1]) {
      const cityName = pattern1[1].trim()
      return `How's the weather in ${cityName}`
    }
    // Pattern: "[city]の天気" - this is the most common pattern
    // Match any characters (including English) before "の天気"
    // Use a more flexible pattern that handles edge cases
    const pattern2 = trimmed.match(/^(.+?)の天気\s*$/)
    if (pattern2 && pattern2[1]) {
      const cityName = pattern2[1].trim()
      if (cityName) {
        // Capitalize first letter of city name
        const capitalizedCity = cityName.charAt(0).toUpperCase() + cityName.slice(1)
        return `Weather in ${capitalizedCity}`
      }
    }
    // Pattern: "[city]の天気について"
    const pattern3 = trimmed.match(/^(.+?)の天気について/)
    if (pattern3 && pattern3[1]) {
      const cityName = pattern3[1].trim()
      const capitalizedCity = cityName.charAt(0).toUpperCase() + cityName.slice(1)
      return `Tell me about the weather in ${capitalizedCity}`
    }
    // Pattern: "[city]の天気を見せてください"
    const pattern4 = trimmed.match(/^(.+?)の天気を見せてください/)
    if (pattern4 && pattern4[1]) {
      const cityName = pattern4[1].trim()
      const capitalizedCity = cityName.charAt(0).toUpperCase() + cityName.slice(1)
      return `Show me weather in ${capitalizedCity}`
    }
    // Pattern: "[city]の天気について教えてください"
    const pattern5 = trimmed.match(/^(.+?)の天気について教えてください/)
    if (pattern5 && pattern5[1]) {
      const cityName = pattern5[1].trim()
      const capitalizedCity = cityName.charAt(0).toUpperCase() + cityName.slice(1)
      return `Tell me about the weather in ${capitalizedCity}`
    }
    // Generic pattern: contains "天気" - try to extract city
    if (trimmed.includes("天気")) {
      // Try multiple patterns to extract city name
      // Pattern 1: "の天気" (most common) - this should catch "jabalpurの天気"
      let cityMatch = trimmed.match(/(.+?)の天気/)
      if (cityMatch && cityMatch[1] && cityMatch[1].trim()) {
        const cityName = cityMatch[1].trim()
        const capitalizedCity = cityName.charAt(0).toUpperCase() + cityName.slice(1)
        return `Weather in ${capitalizedCity}`
      }
      // Pattern 2: Just "天気" with city name before it (space separated)
      cityMatch = trimmed.match(/([^\s天気]+)\s*天気/)
      if (cityMatch && cityMatch[1] && cityMatch[1].trim()) {
        const cityName = cityMatch[1].trim()
        const capitalizedCity = cityName.charAt(0).toUpperCase() + cityName.slice(1)
        return `Weather in ${capitalizedCity}`
      }
      // Fallback: use extractCity if it works
      if (city) {
        return `Weather in ${city}`
      }
      // Last resort: if we can't extract city, return a generic translation
      return `Weather information`
    }
  }

  // If no pattern matches, return original content
  return content
}

/**
 * Translates a message content based on weather data and target language
 */
export function translateMessageContent(
  message: { content: string; weatherData?: WeatherData; originalLanguage?: "en" | "ja"; role?: "user" | "assistant" },
  targetLanguage: "en" | "ja",
): string {
  // If message has weather data, regenerate it in the target language
  if (message.weatherData) {
    return formatWeatherMessage(message.weatherData, targetLanguage)
  }

  // If original language matches target, return as-is (unless it's a user message that needs translation)
  if (message.originalLanguage === targetLanguage && message.role !== "user") {
    return message.content
  }

  // Translate user messages - always try to translate if originalLanguage is set
  if (message.role === "user" && message.originalLanguage) {
    const translated = translateUserMessage(message.content, message.originalLanguage, targetLanguage)
    return translated
  }

  // For user messages without originalLanguage, try to detect and translate
  if (message.role === "user" && !message.originalLanguage) {
    // Detect if content looks Japanese
    const looksJapanese = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(message.content)
    const assumedLang = looksJapanese ? "ja" : "en"
    if (assumedLang !== targetLanguage) {
      return translateUserMessage(message.content, assumedLang, targetLanguage)
    }
  }

  // For other messages, return original content
  return message.content
}

