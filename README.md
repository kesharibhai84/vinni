# Weather AI Chatbot - Feast & Forecast

A Next.js application that provides weather information and AI-powered food & sports recommendations based on weather conditions. The app supports both English and Japanese languages.

## 🚀 Features

- **Weather Information**: Get current weather and forecasts for any city worldwide
- **AI Recommendations**: Receive personalized food and sports recommendations based on weather conditions
- **Multi-language Support**: Available in English and Japanese
- **Chat Interface**: Interactive chat-based interface for weather queries
- **Voice Support**: Voice input capabilities
- **Modern UI**: Built with Next.js, TypeScript, Tailwind CSS, and Radix UI

## 📋 Prerequisites

- Node.js 18+ installed
- pnpm package manager installed
- API keys for:
  - OpenWeather API (free tier available)
  - Google Gemini API (free tier available)

## 🛠️ Setup Instructions

### 1. Install Dependencies

The project uses `pnpm` as the package manager. Dependencies should already be installed, but if needed:

```bash
pnpm install
```

### 2. Configure Environment Variables

1. Open the `.env.local` file in the root directory
2. Replace the placeholder values with your actual API keys:

```env
VITE_OPENWEATHER_API_KEY=your_actual_openweather_api_key
VITE_GEMINI_API_KEY=your_actual_gemini_api_key
```

#### Getting API Keys:

**OpenWeather API:**
1. Sign up at [https://openweathermap.org/api](https://openweathermap.org/api)
2. Get your free API key from [https://home.openweathermap.org/api_keys](https://home.openweathermap.org/api_keys)
3. Free tier: 60 calls/minute, 1,000,000 calls/month

**Google Gemini API:**
1. Visit [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Free tier available with usage limits

### 3. Run the Development Server

```bash
pnpm dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### 4. Build for Production

```bash
pnpm build
pnpm start
```

## 📁 Project Structure

```
weather-ai-vinayak/
├── app/                    # Next.js app directory
│   ├── actions.ts         # Server actions for API calls
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── chat-page.tsx     # Main chat interface
│   ├── weather-card.tsx  # Weather display component
│   └── ui/               # UI component library
├── lib/                  # Core libraries
│   ├── api/              # API integrations
│   │   ├── gemini.ts     # Google Gemini API
│   │   └── openmeteo.ts  # OpenWeather API
│   ├── ai/               # AI chat service
│   └── utils/            # Utility functions
└── public/               # Static assets
```

## 🔧 Technologies Used

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Radix UI** - UI components
- **Google Gemini API** - AI recommendations
- **OpenWeather API** - Weather data
- **pnpm** - Package manager

## 📝 Usage

1. Start the development server
2. Open [http://localhost:3000](http://localhost:3000)
3. Ask about weather in any city, for example:
   - "What's the weather in Tokyo?"
   - "Weather in New York"
   - "東京の天気は？" (Japanese)

4. The app will provide:
   - Current weather information
   - AI-powered food recommendations
   - Sports activity suggestions
   - Personalized reasoning

## ⚠️ Important Notes

- The app requires both API keys to function fully
- Without API keys, the app will use fallback recommendations
- Make sure to keep your `.env.local` file secure and never commit it to version control
- The `.env.local` file is already in `.gitignore`

## 🐛 Troubleshooting

**Issue: API calls failing**
- Verify your API keys are correct in `.env.local`
- Check that you haven't exceeded API rate limits
- Ensure the environment variables are named correctly (VITE_OPENWEATHER_API_KEY and VITE_GEMINI_API_KEY)

**Issue: Dependencies not installing**
- Make sure you have pnpm installed: `npm install -g pnpm`
- Try deleting `node_modules` and `pnpm-lock.yaml`, then run `pnpm install` again

**Issue: Port 3000 already in use**
- Change the port: `pnpm dev -- -p 3001`
- Or stop the process using port 3000

## 📄 License

This project is private and for personal use.

