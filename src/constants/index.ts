export const CATEGORIES = [
  { value: "SHIRTS", label: "Shirts", icon: "👔" },
  { value: "TSHIRTS", label: "T-Shirts", icon: "👕" },
  { value: "PANTS", label: "Pants", icon: "👖" },
  { value: "JEANS", label: "Jeans", icon: "👖" },
  { value: "JACKETS", label: "Jackets", icon: "🧥" },
  { value: "DRESSES", label: "Dresses", icon: "👗" },
  { value: "SHOES", label: "Shoes", icon: "👞" },
  { value: "ACCESSORIES", label: "Accessories", icon: "⌚" },
] as const;

export const SEASONS = [
  { value: "SPRING", label: "Spring", icon: "🌸" },
  { value: "SUMMER", label: "Summer", icon: "☀️" },
  { value: "FALL", label: "Fall", icon: "🍂" },
  { value: "WINTER", label: "Winter", icon: "❄️" },
] as const;

export const FORMALITY_LEVELS = [
  { value: "CASUAL", label: "Casual" },
  { value: "SMART_CASUAL", label: "Smart Casual" },
  { value: "BUSINESS", label: "Business" },
  { value: "FORMAL", label: "Formal" },
] as const;

export const OCCASIONS = [
  { value: "CASUAL", label: "Casual", icon: "😊", description: "Everyday comfort" },
  { value: "WORK", label: "Work", icon: "💼", description: "Office appropriate" },
  { value: "BUSINESS", label: "Business", icon: "🏢", description: "Professional meetings" },
  { value: "WEDDING", label: "Wedding", icon: "💒", description: "Wedding guest attire" },
  { value: "DATE_NIGHT", label: "Date Night", icon: "🌹", description: "Romantic evening" },
  { value: "TRAVEL", label: "Travel", icon: "✈️", description: "Comfortable & stylish" },
  { value: "PARTY", label: "Party", icon: "🎉", description: "Night out" },
] as const;

export const COLORS = [
  { value: "Black", hex: "#000000" },
  { value: "White", hex: "#FFFFFF" },
  { value: "Navy", hex: "#001F3F" },
  { value: "Blue", hex: "#0074D9" },
  { value: "Red", hex: "#DC3545" },
  { value: "Green", hex: "#2ECC40" },
  { value: "Gray", hex: "#AAAAAA" },
  { value: "Brown", hex: "#8B4513" },
  { value: "Beige", hex: "#F5F5DC" },
  { value: "Pink", hex: "#FF69B4" },
  { value: "Purple", hex: "#7B2FBE" },
  { value: "Yellow", hex: "#FFD700" },
  { value: "Orange", hex: "#FF851B" },
  { value: "Olive", hex: "#808000" },
  { value: "Burgundy", hex: "#800020" },
  { value: "Teal", hex: "#39CCCC" },
] as const;

export const STYLE_TYPES = [
  "Minimalist",
  "Classic",
  "Streetwear",
  "Bohemian",
  "Preppy",
  "Athleisure",
  "Vintage",
  "Modern",
  "Elegant",
  "Casual Chic",
] as const;

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/wardrobe", label: "Wardrobe", icon: "Shirt" },
  { href: "/outfits", label: "Outfits", icon: "Sparkles" },
  { href: "/chat", label: "AI Assistant", icon: "MessageSquare" },
  { href: "/profile", label: "Profile", icon: "User" },
] as const;

export const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: "BarChart3" },
  { href: "/admin/users", label: "Users", icon: "Users" },
  { href: "/admin/analytics", label: "Analytics", icon: "TrendingUp" },
] as const;
