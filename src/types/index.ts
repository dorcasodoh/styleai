export interface WardrobeItemType {
  id: string;
  userId: string;
  imageUrl: string;
  name: string;
  category: Category;
  color: string;
  material?: string | null;
  pattern?: string | null;
  style?: string | null;
  season?: string | null;
  formality: string;
  brand?: string | null;
  notes?: string | null;
  wearCount: number;
  lastWornAt?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface OutfitType {
  id: string;
  userId: string;
  name: string;
  occasion: Occasion;
  description?: string | null;
  reasoning?: string | null;
  styleScore?: number | null;
  weatherNote?: string | null;
  createdAt: Date | string;
  items: OutfitItemType[];
  favorites?: FavoriteType[];
}

export interface OutfitItemType {
  id: string;
  outfitId: string;
  wardrobeItemId: string;
  wardrobeItem: WardrobeItemType;
}

export interface FavoriteType {
  id: string;
  userId: string;
  outfitId: string;
  wornCount: number;
  lastWornAt?: Date | string | null;
  createdAt: Date | string;
  outfit?: OutfitType;
}

export interface StyleProfileType {
  id: string;
  userId: string;
  topColors?: string | null;
  topCategories?: string | null;
  acceptedCount: number;
  rejectedCount: number;
  styleDna?: string | null;
  updatedAt: Date | string;
}

export interface ChatMessageType {
  id: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  metadata?: string | null;
  createdAt: Date | string;
}

export interface WeatherData {
  temp: number;
  feelsLike: number;
  condition: string;
  description: string;
  icon: string;
  wind: number;
  humidity: number;
  rain: boolean;
  city: string;
}

export interface AIAnalysisResult {
  category: Category;
  color: string;
  material: string;
  pattern: string;
  season: string[];
  style: string;
  formality: string;
}

export interface GeneratedOutfit {
  name: string;
  items: string[]; // wardrobe item IDs
  reasoning: string;
  styleScore: number;
  weatherSuitability: string;
}

export interface StyleDNA {
  primary: string;
  secondary: string;
  palette: string;
  traits: string[];
}

export interface DashboardStats {
  totalItems: number;
  totalOutfits: number;
  favoriteCount: number;
  itemsWornThisWeek: number;
  mostWornItems: WardrobeItemType[];
  recentOutfits: OutfitType[];
  colorDistribution: { color: string; count: number }[];
  categoryDistribution: { category: string; count: number }[];
}

export type Category =
  | "SHIRTS"
  | "TSHIRTS"
  | "PANTS"
  | "JEANS"
  | "JACKETS"
  | "DRESSES"
  | "SHOES"
  | "ACCESSORIES";

export type Occasion =
  | "CASUAL"
  | "WORK"
  | "BUSINESS"
  | "WEDDING"
  | "DATE_NIGHT"
  | "TRAVEL"
  | "PARTY";

export type Season = "SPRING" | "SUMMER" | "FALL" | "WINTER";
export type Formality = "CASUAL" | "SMART_CASUAL" | "BUSINESS" | "FORMAL";
export type UserRole = "USER" | "ADMIN";

export interface UserProfile {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  gender?: string | null;
  preferredStyle?: string | null;
  favoriteColors?: string | null;
  clothingSizes?: string | null;
  location?: string | null;
  role: string;
}
