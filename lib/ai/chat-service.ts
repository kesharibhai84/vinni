// Service for managing chat interactions with weather and AI recommendations

import type { WeatherData, Recommendations } from "../types"
import { geocodeCity, getWeatherByDate, getCurrentWeather } from "../api/openmeteo"
import { generateRecommendations } from "../api/gemini"
import { extractCity } from "../utils/city-parser"
import { parseDate, formatDate } from "../utils/date-parser"

interface ChatServiceResponse {
  message: string
  weatherData?: WeatherData
  recommendations?: Recommendations
}

export const processChatMessage = async (
  userInput: string,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
  language: "en" | "ja",
  lastCity: string | null,
  geminiApiKey?: string,
): Promise<ChatServiceResponse> => {
  try {
    // Extract city and date from user input
    const city = extractCity(userInput) || lastCity
    const date = parseDate(userInput, language)

    // If user is asking about weather
    if (city && (userInput.toLowerCase().includes("weather") || userInput.toLowerCase().includes("天気"))) {
      const geocodeResult = await geocodeCity(city)

      if (!geocodeResult) {
        return {
          message:
            language === "en"
              ? `I couldn't find the city "${city}". Could you try another city name?`
              : `都市"${city}"が見つかりません。別の都市名をお試しください。`,
        }
      }

      let weatherData: WeatherData | null

      if (date) {
        weatherData = await getWeatherByDate(geocodeResult.lat, geocodeResult.lon, date)
      } else {
        weatherData = await getCurrentWeather(geocodeResult.lat, geocodeResult.lon)
      }

      if (!weatherData) {
        return {
          message:
            language === "en"
              ? "Could not retrieve weather data. Please try again."
              : "天気データを取得できませんでした。もう一度お試しください。",
        }
      }

      // Update weather data with city and country info
      weatherData.city = geocodeResult.name
      weatherData.country = geocodeResult.country

      // Generate recommendations based on weather
      const weatherDescription = `${weatherData.condition}, ${weatherData.temperature}°C, Humidity: ${weatherData.humidity}%`
      const recommendations = await generateRecommendations(
        weatherDescription,
        geocodeResult.name,
        conversationHistory,
        geminiApiKey,
        language,
      )

      const recommendationsWithLanguage = recommendations
        ? {
            ...recommendations,
            originalLanguage: language,
          }
        : undefined

      const formattedDate = formatDate(weatherData.date, language)
      const responseMessage =
        language === "en"
          ? `The weather in ${geocodeResult.name}, ${geocodeResult.country} on ${formattedDate} is ${weatherData.condition} with a temperature of ${weatherData.temperature}°C (feels like ${weatherData.feelsLike}°C). Humidity is ${weatherData.humidity}% and wind speed is ${weatherData.windSpeed} km/h.`
          : `${formattedDate}の${geocodeResult.name}、${geocodeResult.country}の天気は${weatherData.condition}で、気温は${weatherData.temperature}°C（体感気温${weatherData.feelsLike}°C）です。湿度は${weatherData.humidity}%、風速は${weatherData.windSpeed}km/hです。`

      return {
        message: responseMessage,
        weatherData,
        recommendations: recommendationsWithLanguage,
      }
    }

    // Handle general conversation or context-based recommendations
    // If user provides weather context (e.g., "It's raining outside")
    const weatherContext = extractWeatherContext(userInput, language)
    if (weatherContext && !city) {
      const recommendations = await generateRecommendations(
        weatherContext,
        "Current location",
        conversationHistory,
        geminiApiKey,
        language,
      )

      const recommendationsWithLanguage = recommendations
        ? {
            ...recommendations,
            originalLanguage: language,
          }
        : undefined

      const responseMessage =
        language === "en"
          ? `Based on the ${weatherContext}, here are my recommendations for you:`
          : `${weatherContext}に基づいて、あなたへのお勧めは次のとおりです。`

      return {
        message: responseMessage,
        recommendations: recommendationsWithLanguage,
      }
    }

    // General conversation fallback
    return {
      message:
        language === "en"
          ? "I can help you with weather information and personalized recommendations. Try asking me about the weather in a specific city!"
          : "天気情報と個人向けの推奨事項でお手伝いします。特定の都市の天気について尋ねてみてください。",
    }
  } catch (error) {
    console.error("Chat service error:", error)
    return {
      message: "An error occurred. Please try again later.",
    }
  }
}

// Extract weather context from user input (e.g., "It's raining", "It's sunny")
const extractWeatherContext = (input: string, language: "en" | "ja"): string | null => {
  if (language === "en") {
    const weatherPhrases = [
      {
        pattern: /(?:it's|it is)\s+(rainy|raining|snowing|snowy|sunny|cloudy|foggy|windy|hot|cold|warm|cold)/i,
        desc: "It is",
      },
      { pattern: /(?:it's|it is)\s+(\w+)\s+outside/i, desc: "It is" },
    ]

    for (const { pattern, desc } of weatherPhrases) {
      const match = input.match(pattern)
      if (match) {
        return `${desc} ${match[1]}`
      }
    }
  } else if (language === "ja") {
    const weatherPhrases = ["雨", "晴れ", "曇り", "雪", "風", "暑い", "寒い", "暖かい"]
    for (const phrase of weatherPhrases) {
      if (input.includes(phrase)) {
        return `${phrase}の天気`
      }
    }
  }

  return null
}
