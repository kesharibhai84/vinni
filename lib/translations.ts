// Translation strings for EN and JA

export const translations = {
  en: {
    // Navigation
    "nav.title": "Feast & Forecast",
    "nav.clear": "Clear conversation",
    "nav.language": "Language",
    "nav.theme": "Theme",

    // Chat
    "chat.welcome": "Welcome to Feast & Forecast",
    "chat.subtitle": "Ask about weather and get food & sports recommendations",
    "chat.askAnything": "Ask me anything",
    "chat.askAnythingSubtitle": "Weather, food, sports, or any question you have.",
    "chat.placeholder": "Ask about weather in any city...",
    "chat.send": "Send",
    "chat.thinking": "Thinking...",
    "chat.suggestion.tokyo": "Weather in Tokyo",
    "chat.suggestion.newyork": "Weather in New York",
    "chat.suggestion.london": "Weather in London",
    "chat.suggestion.today": "Today's weather",
    "chat.suggestion.add": "Add new suggestion",
    "chat.suggestion.addPlaceholder": "Enter a suggestion...",
    "chat.suggestion.addButton": "Add",
    "chat.suggestion.cancel": "Cancel",
    "chat.suggestion.remove": "Remove",

    // Voice
    "voice.listening": "Listening...",
    "voice.start": "Start speaking",
    "voice.error.microphone": "Microphone not found",
    "voice.error.permission": "Microphone permission denied",
    "voice.error.network": "Network error during speech recognition",
    "voice.error.noSpeech": "No speech detected",

    // Welcome Screen
    "welcome.weather": "Ask about weather",
    "welcome.food": "Get food suggestions",
    "welcome.sports": "Sports recommendations",

    // Weather
    "weather.temperature": "Temperature",
    "weather.feelsLike": "Feels like",
    "weather.humidity": "Humidity",
    "weather.windSpeed": "Wind speed",
    "weather.visibility": "Visibility",
    "weather.condition": "Condition",

    // Recommendations
    "recommendations.food": "Food Recommendations",
    "recommendations.sports": "Sports Recommendations",
    "recommendations.reasoning": "Why these recommendations?",

    // Errors
    "error.invalidCity": "City not found",
    "error.invalidDate": "Invalid date format",
    "error.noWeatherData": "No weather data available",
    "error.apiError": "API error occurred",
  },
  ja: {
    // Navigation
    "nav.title": "フィースト＆フォーキャスト",
    "nav.clear": "会話をクリア",
    "nav.language": "言語",
    "nav.theme": "テーマ",

    // Chat
    "chat.welcome": "フィースト＆フォーキャストへようこそ",
    "chat.subtitle": "天気について尋ね、食べ物とスポーツの推奨事項を取得します",
    "chat.askAnything": "何でも聞いてください",
    "chat.askAnythingSubtitle": "天気、食べ物、スポーツ、またはご質問がございます。",
    "chat.placeholder": "任意の都市の天気について尋ねてください...",
    "chat.send": "送信",
    "chat.thinking": "考え中...",
    "chat.suggestion.tokyo": "東京の天気",
    "chat.suggestion.newyork": "ニューヨークの天気",
    "chat.suggestion.london": "ロンドンの天気",
    "chat.suggestion.today": "今日の天気",
    "chat.suggestion.add": "新しい提案を追加",
    "chat.suggestion.addPlaceholder": "提案を入力...",
    "chat.suggestion.addButton": "追加",
    "chat.suggestion.cancel": "キャンセル",
    "chat.suggestion.remove": "削除",

    // Voice
    "voice.listening": "リスニング中...",
    "voice.start": "話す",
    "voice.error.microphone": "マイクが見つかりません",
    "voice.error.permission": "マイク許可が拒否されました",
    "voice.error.network": "音声認識中にネットワークエラーが発生しました",
    "voice.error.noSpeech": "音声が検出されません",

    // Welcome Screen
    "welcome.weather": "天気について尋ねる",
    "welcome.food": "食べ物の提案を取得",
    "welcome.sports": "スポーツの推奨事項",

    // Weather
    "weather.temperature": "気温",
    "weather.feelsLike": "体感気温",
    "weather.humidity": "湿度",
    "weather.windSpeed": "風速",
    "weather.visibility": "視界",
    "weather.condition": "天気",

    // Recommendations
    "recommendations.food": "食べ物の推奨事項",
    "recommendations.sports": "スポーツの推奨事項",
    "recommendations.reasoning": "これらの推奨事項の理由は何ですか？",

    // Errors
    "error.invalidCity": "都市が見つかりません",
    "error.invalidDate": "無効な日付形式",
    "error.noWeatherData": "天気データは利用できません",
    "error.apiError": "APIエラーが発生しました",
  },
} as const

export type TranslationKey = keyof typeof translations.en
