"use client"

import type React from "react"
import type { WeatherData, Recommendations } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"
import { formatDate } from "@/lib/utils/date-parser"
import { translateRecommendations } from "@/lib/utils/recommendation-translator"

interface WeatherCardProps {
  weatherData: WeatherData
  recommendations?: Recommendations
}

const getWeatherIcon = (weatherCode: number): string => {
  if (weatherCode === 0 || weatherCode === 1) return "☀️"
  if (weatherCode === 2) return "⛅"
  if (weatherCode === 3) return "☁️"
  if (weatherCode === 45 || weatherCode === 48) return "🌫️"
  if (weatherCode === 51 || weatherCode === 53 || weatherCode === 55) return "🌦️"
  if (weatherCode === 61 || weatherCode === 63 || weatherCode === 65) return "🌧️"
  if (weatherCode === 71 || weatherCode === 73 || weatherCode === 75) return "❄️"
  if (weatherCode === 80 || weatherCode === 81 || weatherCode === 82) return "⛈️"
  if (weatherCode === 85 || weatherCode === 86) return "🌨️"
  if (weatherCode === 95 || weatherCode === 96 || weatherCode === 99) return "⚡"
  return "🌤️"
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ weatherData, recommendations }) => {
  const { t, language } = useLanguage()

  const weatherIcon = getWeatherIcon(weatherData.weatherCode)
  const formattedDate = formatDate(weatherData.date, language)

  const translatedRecommendations = recommendations
    ? {
        ...recommendations,
        food: translateRecommendations(recommendations.food, recommendations.originalLanguage || "en", language),
        sports: translateRecommendations(recommendations.sports, recommendations.originalLanguage || "en", language),
      }
    : undefined

  return (
    <div className="my-3 sm:my-4 space-y-3 sm:space-y-4">
      {/* Main Weather Card */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 rounded-xl sm:rounded-2xl border border-blue-200 dark:border-slate-600 p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4 sm:mb-6">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-1 truncate">
              {weatherData.city}, {weatherData.country}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">{formattedDate}</p>
          </div>
          <div className="text-3xl sm:text-4xl md:text-5xl flex-shrink-0 ml-2">{weatherIcon}</div>
        </div>

        {/* Temperature Display */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="bg-white dark:bg-slate-800 rounded-lg sm:rounded-xl p-3 sm:p-4">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("weather.temperature")}</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400">{weatherData.temperature}°C</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg sm:rounded-xl p-3 sm:p-4">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("weather.feelsLike")}</p>
            <p className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400">{weatherData.feelsLike}°C</p>
          </div>
        </div>

        {/* Weather Details Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-2.5 sm:p-3">
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">{t("weather.humidity")}</p>
            <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">{weatherData.humidity}%</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-2.5 sm:p-3">
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">{t("weather.windSpeed")}</p>
            <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">{weatherData.windSpeed} km/h</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-2.5 sm:p-3">
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">{t("weather.visibility")}</p>
            <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">{weatherData.visibility} km</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-2.5 sm:p-3">
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">{t("weather.condition")}</p>
            <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">{weatherData.condition}</p>
          </div>
        </div>
      </div>

      {/* Recommendations Section */}
      {translatedRecommendations && (
        <div className="space-y-3 sm:space-y-4">
          {/* Food Recommendations */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl sm:rounded-2xl border border-purple-200 dark:border-purple-800 p-4 sm:p-6">
            <h4 className="text-base sm:text-lg font-bold text-purple-900 dark:text-purple-300 mb-3 sm:mb-4 flex items-center gap-2">
              <span>🍽️</span>
              {t("recommendations.food")}
            </h4>
            <ul className="space-y-2">
              {translatedRecommendations.food.map((item, index) => (
                <li key={index} className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-purple-500 flex-shrink-0"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Sports Recommendations */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl sm:rounded-2xl border border-blue-200 dark:border-blue-800 p-4 sm:p-6">
            <h4 className="text-base sm:text-lg font-bold text-blue-900 dark:text-blue-300 mb-3 sm:mb-4 flex items-center gap-2">
              <span>⚽</span>
              {t("recommendations.sports")}
            </h4>
            <ul className="space-y-2">
              {translatedRecommendations.sports.map((item, index) => (
                <li key={index} className="flex items-center gap-2 sm:gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-blue-500 flex-shrink-0"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Reasoning */}
          {translatedRecommendations.reasoning && (
            <div className="bg-slate-100 dark:bg-slate-800 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-700">
              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mb-2">
                {t("recommendations.reasoning")}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {translatedRecommendations.reasoning}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
