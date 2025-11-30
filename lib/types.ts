// Type definitions for the AI Weather Chatbot

export interface Message {
  id: string
  content: string
  role: "user" | "assistant"
  timestamp: Date
  weatherData?: WeatherData
  recommendations?: Recommendations
  originalLanguage?: "en" | "ja"
  originalContent?: string // Store the original content before any translation
}

export interface WeatherData {
  city: string
  country: string
  temperature: number
  feelsLike: number
  condition: string
  humidity: number
  windSpeed: number
  visibility: number
  date: Date
  latitude: number
  longitude: number
  weatherCode: number
}

export interface Recommendations {
  food: string[]
  sports: string[]
  reasoning: string
  originalLanguage?: "en" | "ja"
}

export interface ChatContextType {
  messages: Message[]
  addMessage: (message: Omit<Message, "id" | "timestamp">) => void
  clearMessages: () => void
  lastCity: string | null
  setLastCity: (city: string) => void
}

export interface ThemeContextType {
  isDark: boolean
  toggleTheme: () => void
}

export interface LanguageContextType {
  language: "en" | "ja"
  toggleLanguage: () => void
  t: (key: string) => string
}

export interface VoiceContextType {
  isListening: boolean
  transcript: string
  interimTranscript: string
  error: string | null
  startListening: () => void
  stopListening: () => void
  resetTranscript: () => void
}
