import OpenAI from "openai";
import type { AIAnalysisResult, GeneratedOutfit, WardrobeItemType } from "@/types";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

function isDemoMode(): boolean {
  return !openai || process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}

// ─── Clothing Analysis ─────────────────────────────────────────────────────────

const ANALYSIS_PROMPT = `You are a fashion expert AI. Analyze this clothing item image and return a JSON object with these exact fields:
{
  "category": one of "SHIRTS", "TSHIRTS", "PANTS", "JEANS", "JACKETS", "DRESSES", "SHOES", "ACCESSORIES",
  "color": primary color name (e.g. "Navy Blue", "Black", "Burgundy"),
  "material": fabric type (e.g. "Cotton", "Denim", "Leather", "Silk", "Polyester"),
  "pattern": pattern type (e.g. "Solid", "Striped", "Plaid", "Floral", "Checkered"),
  "season": array of suitable seasons from ["SPRING", "SUMMER", "FALL", "WINTER"],
  "style": style category (e.g. "Casual", "Formal", "Streetwear", "Classic", "Bohemian"),
  "formality": one of "CASUAL", "SMART_CASUAL", "BUSINESS", "FORMAL"
}
Return ONLY valid JSON, no markdown or extra text.`;

export async function analyzeClothing(imageUrl: string): Promise<AIAnalysisResult> {
  if (isDemoMode()) {
    return getMockAnalysis();
  }

  const response = await openai!.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: ANALYSIS_PROMPT },
          { type: "image_url", image_url: { url: imageUrl } },
        ],
      },
    ],
    max_tokens: 500,
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content || "";
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Failed to parse AI response");

  return JSON.parse(jsonMatch[0]) as AIAnalysisResult;
}

// ─── Outfit Generation ──────────────────────────────────────────────────────────

export async function generateOutfits(
  wardrobeItems: WardrobeItemType[],
  occasion: string,
  weather?: { temp: number; condition: string; wind: number } | null,
  userStyle?: string | null
): Promise<GeneratedOutfit[]> {
  if (isDemoMode()) {
    return getMockOutfits(wardrobeItems, occasion);
  }

  const itemList = wardrobeItems
    .map(
      (item) =>
        `[ID: ${item.id}] ${item.name} - ${item.category}, ${item.color}, ${item.formality}`
    )
    .join("\n");

  const weatherInfo = weather
    ? `Weather: ${weather.temp}°F, ${weather.condition}, Wind: ${weather.wind}mph`
    : "Weather: not specified";

  const prompt = `You are an elite fashion stylist. Generate exactly 3 complete outfit recommendations.

User's Wardrobe Items:
${itemList}

Occasion: ${occasion}
${weatherInfo}
${userStyle ? `User's preferred style: ${userStyle}` : ""}

For each outfit, return a JSON array with exactly 3 objects:
[
  {
    "name": "Outfit name",
    "items": ["item_id_1", "item_id_2", "item_id_3"],
    "reasoning": "Why this outfit works for the occasion",
    "styleScore": 85,
    "weatherSuitability": "How suitable for current weather"
  }
]

Rules:
- Use ONLY item IDs from the wardrobe list above
- Each outfit should have 2-5 items
- Include a mix of top, bottom, shoes when available
- Style score should be 1-100
- Return ONLY valid JSON array, no markdown`;

  const response = await openai!.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1500,
    temperature: 0.7,
  });

  const content = response.choices[0]?.message?.content || "";
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error("Failed to parse outfit recommendations");

  return JSON.parse(jsonMatch[0]) as GeneratedOutfit[];
}

// ─── Fashion Chat Assistant ─────────────────────────────────────────────────────

export async function chatWithAssistant(
  messages: { role: "user" | "assistant"; content: string }[],
  wardrobeContext: WardrobeItemType[]
): Promise<string> {
  if (isDemoMode()) {
    return getMockChatResponse(messages[messages.length - 1]?.content || "");
  }

  const wardrobeSummary =
    wardrobeContext.length > 0
      ? `\n\nUser's wardrobe contains ${wardrobeContext.length} items:\n${wardrobeContext
          .slice(0, 20)
          .map((i) => `- ${i.name} (${i.category}, ${i.color})`)
          .join("\n")}`
      : "\n\nUser has not added any items to their wardrobe yet.";

  const systemMessage = `You are StyleAI, a premium AI fashion assistant. You help users with outfit recommendations, style advice, and wardrobe management. Be friendly, knowledgeable, and concise. Use the user's actual wardrobe items when making recommendations.${wardrobeSummary}`;

  const response = await openai!.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemMessage },
      ...messages.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    ],
    max_tokens: 800,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
}

// ─── Style DNA Generation ───────────────────────────────────────────────────────

export async function generateStyleDNA(
  wardrobeItems: WardrobeItemType[],
  acceptedCount: number,
  rejectedCount: number
): Promise<{ primary: string; secondary: string; palette: string; traits: string[] }> {
  if (isDemoMode()) {
    return {
      primary: "Minimalist",
      secondary: "Business Casual",
      palette: "Neutral Tones",
      traits: ["Clean Lines", "Versatile", "Understated Elegance", "Quality over Quantity"],
    };
  }

  const summary = wardrobeItems
    .map((i) => `${i.category}: ${i.color}, ${i.formality}`)
    .join("; ");

  const prompt = `Based on this wardrobe analysis, create a Style DNA profile:
Wardrobe: ${summary}
Accepted recommendations: ${acceptedCount}
Rejected recommendations: ${rejectedCount}

Return JSON:
{
  "primary": "Primary style archetype",
  "secondary": "Secondary style influence",
  "palette": "Color palette preference",
  "traits": ["trait1", "trait2", "trait3", "trait4"]
}`;

  const response = await openai!.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 300,
    temperature: 0.5,
  });

  const content = response.choices[0]?.message?.content || "";
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Failed to parse style DNA");

  return JSON.parse(jsonMatch[0]);
}

// ─── Mock Data for Demo Mode ────────────────────────────────────────────────────

function getMockAnalysis(): AIAnalysisResult {
  const analyses: AIAnalysisResult[] = [
    {
      category: "SHIRTS",
      color: "Light Blue",
      material: "Cotton",
      pattern: "Solid",
      season: ["SPRING", "SUMMER", "FALL"],
      style: "Classic",
      formality: "SMART_CASUAL",
    },
    {
      category: "PANTS",
      color: "Navy",
      material: "Chino",
      pattern: "Solid",
      season: ["SPRING", "SUMMER", "FALL"],
      style: "Classic",
      formality: "SMART_CASUAL",
    },
    {
      category: "JACKETS",
      color: "Black",
      material: "Leather",
      pattern: "Solid",
      season: ["FALL", "WINTER"],
      style: "Streetwear",
      formality: "CASUAL",
    },
    {
      category: "DRESSES",
      color: "Red",
      material: "Silk",
      pattern: "Floral",
      season: ["SPRING", "SUMMER"],
      style: "Elegant",
      formality: "FORMAL",
    },
  ];
  return analyses[Math.floor(Math.random() * analyses.length)];
}

function getMockOutfits(items: WardrobeItemType[], occasion: string): GeneratedOutfit[] {
  const itemIds = items.map((i) => i.id);
  const selectItems = (count: number) => {
    const shuffled = [...itemIds].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, shuffled.length));
  };

  return [
    {
      name: `${occasion} Look #1 - Effortless Chic`,
      items: selectItems(3),
      reasoning: `This outfit perfectly balances style and comfort for a ${occasion.toLowerCase()} setting. The pieces complement each other in both color and formality, creating a cohesive look.`,
      styleScore: 92,
      weatherSuitability: "Well-suited for current conditions. Layering options available.",
    },
    {
      name: `${occasion} Look #2 - Modern Classic`,
      items: selectItems(3),
      reasoning: `A timeless combination that works exceptionally well for ${occasion.toLowerCase()} occasions. The neutral palette allows for versatile accessorizing.`,
      styleScore: 87,
      weatherSuitability: "Good fit for the temperature range. Consider adding a light layer.",
    },
    {
      name: `${occasion} Look #3 - Bold Statement`,
      items: selectItems(4),
      reasoning: `This outfit makes a confident statement while remaining appropriate for ${occasion.toLowerCase()}. The color palette adds visual interest without overwhelming.`,
      styleScore: 84,
      weatherSuitability: "Appropriate for outdoor conditions with indoor comfort.",
    },
  ];
}

function getMockChatResponse(userMessage: string): string {
  const lower = userMessage.toLowerCase();

  if (lower.includes("wear today") || lower.includes("what should i wear")) {
    return `Great question! Based on your wardrobe, I'd suggest a **smart casual look** today:\n\n👔 A classic button-down shirt in a neutral tone\n👖 Well-fitted chinos or dark jeans\n👞 Clean leather sneakers or loafers\n\nThis combination is versatile enough for most daytime activities while keeping you looking polished. Would you like me to generate specific outfit options from your wardrobe?`;
  }

  if (lower.includes("casual") || lower.includes("relaxed")) {
    return `For a casual vibe, here's what I'd recommend:\n\n👕 Your favorite tee or henley\n👖 Comfortable jeans or joggers\n👟 Fresh sneakers\n\nThe key to elevated casual is **fit** — make sure everything fits well and you'll look put-together even in relaxed pieces. Want me to pull specific items from your wardrobe?`;
  }

  if (lower.includes("formal") || lower.includes("wedding") || lower.includes("business")) {
    return `For formal occasions, let me put together something sharp:\n\n🏢 A well-tailored blazer is your best friend\n👔 Pair it with a crisp dress shirt\n👖 Tailored trousers with a clean break\n👞 Leather Oxford shoes\n\nDon't forget: **accessories make the outfit** — a quality watch and a subtle pocket square can elevate the entire look. Shall I create a specific outfit from your wardrobe?`;
  }

  return `I'd love to help you with your style! Here are some things I can do:\n\n✨ **Generate outfit suggestions** for any occasion\n🎨 **Color coordination** advice based on your wardrobe\n📅 **Seasonal styling** tips\n👗 **Event-specific** outfit planning\n\nJust tell me what you need — whether it's a work outfit, date night look, or everyday style advice!`;
}
