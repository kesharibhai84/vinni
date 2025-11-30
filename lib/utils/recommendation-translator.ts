// Utility to translate food and sports recommendations between English and Japanese

const recommendationTranslations: Record<string, Record<string, string>> = {
  en: {
    "Local cuisine": "地元料理",
    "Balanced meal": "バランスの取れた食事",
    "Seasonal produce": "季節の農産物",
    "Protein-rich dish": "タンパク質豊富な料理",
    Dessert: "デザート",
    "Light snack": "軽食",
    "Hydrating foods": "水分補給食",
    "Warm beverages": "温かい飲み物",
    "Fresh fruits": "新鮮な果物",
    "Vegetable soup": "野菜スープ",
    "Grilled vegetables": "グリル野菜",
    "Pasta dishes": "パスタ料理",
    "Rice bowls": "丼",
    Sushi: "寿司",
    Ramen: "ラーメン",
    Walking: "ウォーキング",
    Jogging: "ジョギング",
    Cycling: "サイクリング",
    Swimming: "水泳",
    Yoga: "ヨガ",
    Stretching: "ストレッチ",
    "Indoor exercises": "室内運動",
    "Team sports": "団体スポーツ",
    Basketball: "バスケットボール",
    Badminton: "バドミントン",
    Tennis: "テニス",
    Football: "フットボール",
    Hiking: "ハイキング",
    Dancing: "ダンス",
    Pilates: "ピラティス",
    "Strength training": "筋力トレーニング",
    "Rock climbing": "ロッククライミング",
    Skateboarding: "スケートボード",
    Surfing: "サーフィン",
    Meditation: "瞑想",
  },
}

export function translateRecommendations(
  items: string[],
  fromLanguage: "en" | "ja",
  toLanguage: "en" | "ja",
): string[] {
  if (fromLanguage === toLanguage) return items

  return items.map((item) => {
    if (fromLanguage === "en" && toLanguage === "ja") {
      return recommendationTranslations.en[item] || item
    }
    if (fromLanguage === "ja" && toLanguage === "en") {
      for (const [en, ja] of Object.entries(recommendationTranslations.en)) {
        if (ja === item) return en
      }
      return item
    }
    return item
  })
}
