// Google Gemini API integration for AI recommendations

import type { Recommendations } from "../types"

interface GeminiMessage {
  role: "user" | "model"
  parts: Array<{
    text: string
  }>
}

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string
      }>
    }
  }>
}

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"

export const generateRecommendations = async (
  weatherDescription: string,
  city: string,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
  apiKey?: string,
  language: "en" | "ja" = "en",
): Promise<Recommendations | null> => {
  // If no API key, return fallback recommendations
  if (!apiKey) {
    return getFallbackRecommendations(weatherDescription, language)
  }

  try {
    const languageInstruction =
      language === "ja"
        ? "Respond in Japanese. All food items and sports activities should be in Japanese."
        : "Respond in English. All food items and sports activities should be in English."

    const systemPrompt = `You are a helpful AI assistant that provides food and sports recommendations based on weather conditions.
    
    ${languageInstruction}
    
    Given weather information, you should:
    1. Suggest 5 specific food items that are appropriate for the weather
    2. Suggest 5 sports activities that can be done in the current weather
    3. Provide a brief reasoning explaining why these recommendations suit the weather
    
    Always respond in JSON format with the following structure:
    {
      "food": ["item1", "item2", "item3", "item4", "item5"],
      "sports": ["activity1", "activity2", "activity3", "activity4", "activity5"],
      "reasoning": "Brief explanation of recommendations"
    }
    
    Keep responses concise and practical.`

    const messages: GeminiMessage[] = [
      ...conversationHistory.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
      {
        role: "user" as const,
        parts: [
          {
            text: `Weather in ${city}: ${weatherDescription}\n\nProvide food and sports recommendations for this weather in the specified JSON format.`,
          },
        ],
      },
    ]

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        system: [{ parts: [{ text: systemPrompt }] }],
        contents: messages,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        },
      }),
    })

    if (!response.ok) {
      console.error("Gemini API error:", response.statusText)
      return getFallbackRecommendations(weatherDescription, language)
    }

    const data: GeminiResponse = await response.json()

    if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
      const text = data.candidates[0].content.parts[0].text

      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        return {
          food: Array.isArray(parsed.food) ? parsed.food.slice(0, 5) : [],
          sports: Array.isArray(parsed.sports) ? parsed.sports.slice(0, 5) : [],
          reasoning: typeof parsed.reasoning === "string" ? parsed.reasoning : "",
        }
      }
    }

    return getFallbackRecommendations(weatherDescription, language)
  } catch (error) {
    console.error("Gemini API error:", error)
    return getFallbackRecommendations(weatherDescription, language)
  }
}

const getFallbackRecommendations = (weatherDescription: string, language: "en" | "ja" = "en"): Recommendations => {
  const lowerDesc = weatherDescription.toLowerCase()

  if (lowerDesc.includes("rain") || lowerDesc.includes("wet")) {
    return {
      food:
        language === "ja"
          ? ["温かいスープ", "温かいお茶", "コンフォートシチュー", "焼きたてのパン", "チョコレートケーキ"]
          : ["Hot soup", "Warm tea", "Comfort stew", "Fresh bread", "Chocolate cake"],
      sports:
        language === "ja"
          ? ["屋内水泳", "ジム運動", "ヨガ", "室内バスケットボール", "ボルダリング"]
          : ["Indoor swimming", "Gym workout", "Yoga", "Indoor basketball", "Climbing"],
      reasoning:
        language === "ja"
          ? "雨の天気は、快適な食べ物と屋内活動に呼びかけています。"
          : "Rainy weather calls for comforting foods and indoor activities.",
    }
  }

  if (lowerDesc.includes("sunny") || lowerDesc.includes("clear")) {
    return {
      food:
        language === "ja"
          ? ["新鮮なサラダ", "冷たいスムージー", "グリル野菜", "フルーツプラッター", "アイスクリーム"]
          : ["Fresh salad", "Cold smoothie", "Grilled vegetables", "Fruit platter", "Ice cream"],
      sports:
        language === "ja"
          ? ["ランニング", "サイクリング", "サッカー", "ビーチバレー", "ハイキング"]
          : ["Running", "Cycling", "Soccer", "Beach volleyball", "Hiking"],
      reasoning:
        language === "ja"
          ? "晴れた天気は、軽い食事と屋外活動に最適です。"
          : "Sunny weather is perfect for light meals and outdoor activities.",
    }
  }

  if (lowerDesc.includes("cold") || lowerDesc.includes("snow") || lowerDesc.includes("freeze")) {
    return {
      food:
        language === "ja"
          ? ["火鍋", "温かいパスタ", "カレー", "ホットチョコレート", "ローストミート"]
          : ["Hot pot", "Warm pasta", "Curry", "Hot chocolate", "Roasted meat"],
      sports:
        language === "ja"
          ? ["スキー", "アイススケート", "スノーボード", "冬のハイキング", "クロスカントリースキー"]
          : ["Skiing", "Ice skating", "Snowboarding", "Winter hiking", "Cross-country skiing"],
      reasoning:
        language === "ja"
          ? "寒い天気は、ハーティーな食事と冬のスポーツに最適です。"
          : "Cold weather is ideal for hearty meals and winter sports.",
    }
  }

  return {
    food:
      language === "ja"
        ? ["地元料理", "バランスの取れた食事", "季節の農産物", "タンパク質豊富な料理", "デザート"]
        : ["Local cuisine", "Balanced meal", "Seasonal produce", "Protein-rich dish", "Dessert"],
    sports:
      language === "ja"
        ? ["ウォーキング", "瞑想", "ダンス", "ストレッチ", "チームスポーツ"]
        : ["Walking", "Meditation", "Dancing", "Stretching", "Team sports"],
    reasoning:
      language === "ja"
        ? "様々な食べ物オプションと様々な身体活動をお楽しみください。"
        : "Enjoy diverse food options and varied physical activities.",
  }
}

export const generateConversationResponse = async (
  userMessage: string,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
  weatherContext?: string,
  apiKey?: string,
): Promise<string> => {
  if (!apiKey) {
    return "I can provide weather-based recommendations, but my AI capabilities are limited without an API key. Please try another query."
  }

  try {
    const messages: GeminiMessage[] = [
      ...conversationHistory.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
      {
        role: "user" as const,
        parts: [
          {
            text: userMessage + (weatherContext ? `\n\nWeather context: ${weatherContext}` : ""),
          },
        ],
      },
    ]

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: messages,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 300,
        },
      }),
    })

    if (!response.ok) {
      return "Sorry, I encountered an error. Please try again."
    }

    const data: GeminiResponse = await response.json()

    if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
      return data.candidates[0].content.parts[0].text
    }

    return "Sorry, I could not generate a response. Please try again."
  } catch (error) {
    console.error("Gemini API error:", error)
    return "Sorry, I encountered an error. Please try again."
  }
}
