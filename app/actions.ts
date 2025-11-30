"use server"

// Server actions for secure API calls
import { processChatMessage as processMessage } from "@/lib/ai/chat-service"

export async function processChatMessageAction(
  userInput: string,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
  language: "en" | "ja",
  lastCity: string | null,
) {
  const geminiApiKey = process.env.VITE_GEMINI_API_KEY

  return processMessage(userInput, conversationHistory, language, lastCity, geminiApiKey)
}

export async function generateAISuggestions(language: "en" | "ja", existingSuggestions?: string[]): Promise<string[]> {
  const geminiApiKey = process.env.VITE_GEMINI_API_KEY

  if (!geminiApiKey) {
    // Return fallback suggestions if no API key
    const fallbacks = language === "ja"
      ? ["パリの天気", "シドニーの天気", "ドバイの天気", "明日の天気", "来週の天気", "週末の天気", "モスクワの天気", "カイロの天気"]
      : ["Weather in Paris", "Weather in Sydney", "Weather in Dubai", "Tomorrow's weather", "Next week's forecast", "Weekend weather", "Weather in Moscow", "Weather in Cairo"]
    
    // Filter out existing suggestions
    if (existingSuggestions && existingSuggestions.length > 0) {
      return fallbacks
        .filter(
          (s) =>
            !existingSuggestions.some(
              (existing) =>
                existing.toLowerCase().includes(s.toLowerCase()) ||
                s.toLowerCase().includes(existing.toLowerCase()),
            ),
        )
        .slice(0, 4)
    }
    return fallbacks.slice(0, 4)
  }

  try {
    const languageInstruction =
      language === "ja"
        ? "Respond in Japanese. All suggestions should be in Japanese."
        : "Respond in English. All suggestions should be in English."

    const existingText = existingSuggestions && existingSuggestions.length > 0
      ? `\n\nIMPORTANT: Avoid these existing suggestions: ${existingSuggestions.slice(0, 8).join(", ")}. Generate completely different and unique suggestions.`
      : ""

    const prompt = `Generate 4 creative and diverse weather-related query suggestions for a weather chatbot. 
    
    ${languageInstruction}
    
    The suggestions should be:
    - Weather queries for different cities around the world (avoid Tokyo, New York, London as they are common)
    - Different types of weather questions (current weather, forecast, specific dates, weekend weather, etc.)
    - Short and concise (max 5-6 words)
    - Varied and interesting
    - Use different cities like Paris, Sydney, Dubai, Mumbai, Berlin, Seoul, Bangkok, Moscow, Cairo, Rio, etc.
    - Include variety: some for cities, some for time-based queries (tomorrow, weekend, next week, next month)
    ${existingText}
    
    Return ONLY a JSON array of exactly 4 strings, nothing else. Example format: ["Weather in Paris", "Tomorrow's forecast", "Weather in Sydney", "Weekend weather"]
    
    Generate 4 unique and diverse suggestions that are different from existing ones:`

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 200,
          },
        }),
      },
    )

    if (!response.ok) {
      throw new Error("Failed to generate suggestions")
    }

    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text

    if (text) {
      // Try to extract JSON array from response
      const jsonMatch = text.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, 4).filter((s: any) => typeof s === "string" && s.trim())
        }
      }
    }

    // Fallback if parsing fails
    throw new Error("Failed to parse suggestions")
  } catch (error) {
    console.error("Error generating AI suggestions:", error)
    // Return fallback suggestions
    return language === "ja"
      ? ["パリの天気", "シドニーの天気", "ドバイの天気", "明日の天気"]
      : ["Weather in Paris", "Weather in Sydney", "Weather in Dubai", "Tomorrow's weather"]
  }
}
