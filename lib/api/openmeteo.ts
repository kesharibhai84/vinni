// OpenWeather API integration for weather data
// Uses VITE_OPENWEATHER_API_KEY environment variable

import type { WeatherData } from "../types"

interface OpenWeatherGeocodeResult {
  lat: number
  lon: number
  name: string
  country: string
}

interface OpenWeatherResponse {
  coord: { lon: number; lat: number }
  weather: Array<{ id: number; main: string; description: string; icon: string }>
  main: {
    temp: number
    feels_like: number
    humidity: number
    visibility?: number
  }
  wind: { speed: number }
  dt: number
  name: string
  sys: { country: string }
}

interface OpenWeatherForecastResponse {
  list: Array<{
    dt: number
    main: { temp_max: number; temp_min: number; humidity: number }
    weather: Array<{ id: number; main: string; description: string }>
    wind: { speed: number }
    visibility: number
  }>
  city: { name: string; country: string }
}

const OPENWEATHER_BASE = "https://api.openweathermap.org"
const API_KEY = process.env.VITE_OPENWEATHER_API_KEY

// Map OpenWeather condition codes to readable conditions
const getWeatherCondition = (main: string): string => {
  const conditionMap: Record<string, string> = {
    Thunderstorm: "Thunderstorm",
    Drizzle: "Drizzle",
    Rain: "Rainy",
    Snow: "Snowy",
    Mist: "Misty",
    Smoke: "Smoke",
    Haze: "Haze",
    Dust: "Dusty",
    Fog: "Foggy",
    Sand: "Sandy",
    Ash: "Ash",
    Squall: "Squall",
    Tornado: "Tornado",
    Clear: "Sunny",
    Clouds: "Cloudy",
  }
  return conditionMap[main] || main
}

export const geocodeCity = async (city: string): Promise<OpenWeatherGeocodeResult | null> => {
  if (!API_KEY) {
    console.warn("OpenWeather API key not configured")
    return null
  }

  try {
    const response = await fetch(
      `${OPENWEATHER_BASE}/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`,
    )

    if (!response.ok) {
      console.error(`Geocoding API error: ${response.status}`)
      return null
    }

    const data: OpenWeatherGeocodeResult[] = await response.json()

    if (data && data.length > 0) {
      return data[0]
    }
    return null
  } catch (error) {
    console.error("Geocoding error:", error)
    return null
  }
}

export const getCurrentWeather = async (latitude: number, longitude: number): Promise<WeatherData | null> => {
  if (!API_KEY) {
    console.warn("OpenWeather API key not configured")
    return null
  }

  try {
    const response = await fetch(
      `${OPENWEATHER_BASE}/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`,
    )

    if (!response.ok) {
      console.error(`Weather API error: ${response.status}`)
      return null
    }

    const data: OpenWeatherResponse = await response.json()

    if (data.main) {
      return {
        city: data.name,
        country: data.sys.country,
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        condition: getWeatherCondition(data.weather[0]?.main || "Unknown"),
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
        visibility: Math.round((data.main.visibility || 10000) / 1000), // Convert to km
        date: new Date(data.dt * 1000),
        latitude,
        longitude,
        weatherCode: data.weather[0]?.id || 0,
      }
    }
    return null
  } catch (error) {
    console.error("Weather API error:", error)
    return null
  }
}

export const getWeatherByDate = async (
  latitude: number,
  longitude: number,
  date: Date,
): Promise<WeatherData | null> => {
  if (!API_KEY) {
    console.warn("OpenWeather API key not configured")
    return null
  }

  try {
    const response = await fetch(
      `${OPENWEATHER_BASE}/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`,
    )

    if (!response.ok) {
      console.error(`Weather API error: ${response.status}`)
      return null
    }

    const data: OpenWeatherForecastResponse = await response.json()

    if (data.list && data.list.length > 0) {
      // Find the forecast entry closest to the requested date (using noon time)
      const targetTime = new Date(date)
      targetTime.setHours(12, 0, 0, 0)
      const targetTimestamp = targetTime.getTime() / 1000

      let closestEntry = data.list[0]
      let closestDiff = Math.abs(closestEntry.dt - targetTimestamp)

      for (const entry of data.list) {
        const diff = Math.abs(entry.dt - targetTimestamp)
        if (diff < closestDiff) {
          closestDiff = diff
          closestEntry = entry
        }
      }

      return {
        city: data.city.name,
        country: data.city.country,
        temperature: Math.round(closestEntry.main.temp_max),
        feelsLike: Math.round(closestEntry.main.temp_min),
        condition: getWeatherCondition(closestEntry.weather[0]?.main || "Unknown"),
        humidity: closestEntry.main.humidity,
        windSpeed: Math.round(closestEntry.wind.speed * 3.6),
        visibility: Math.round(closestEntry.visibility / 1000),
        date,
        latitude,
        longitude,
        weatherCode: closestEntry.weather[0]?.id || 0,
      }
    }
    return null
  } catch (error) {
    console.error("Weather API error:", error)
    return null
  }
}

export const getWeatherForecast = async (latitude: number, longitude: number, days = 7): Promise<WeatherData[]> => {
  if (!API_KEY) {
    console.warn("OpenWeather API key not configured")
    return []
  }

  try {
    const response = await fetch(
      `${OPENWEATHER_BASE}/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`,
    )

    if (!response.ok) {
      console.error(`Weather API error: ${response.status}`)
      return []
    }

    const data: OpenWeatherForecastResponse = await response.json()

    if (data.list && data.city) {
      // Group by day and take one entry per day (noon)
      const forecastByDay = new Map<string, (typeof data.list)[0]>()

      for (const entry of data.list) {
        const date = new Date(entry.dt * 1000)
        const dateKey = date.toISOString().split("T")[0]

        // Keep the noon entry (12:00) if available
        if (!forecastByDay.has(dateKey) || new Date(entry.dt * 1000).getHours() === 12) {
          forecastByDay.set(dateKey, entry)
        }
      }

      return Array.from(forecastByDay.values())
        .slice(0, days)
        .map((entry) => ({
          city: data.city.name,
          country: data.city.country,
          temperature: Math.round(entry.main.temp_max),
          feelsLike: Math.round(entry.main.temp_min),
          condition: getWeatherCondition(entry.weather[0]?.main || "Unknown"),
          humidity: entry.main.humidity,
          windSpeed: Math.round(entry.wind.speed * 3.6),
          visibility: Math.round(entry.visibility / 1000),
          date: new Date(entry.dt * 1000),
          latitude,
          longitude,
          weatherCode: entry.weather[0]?.id || 0,
        }))
    }
    return []
  } catch (error) {
    console.error("Weather API error:", error)
    return []
  }
}
