"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  CloudSun,
  Heart,
  Calendar,
  CheckCircle,
  HelpCircle,
  AlertCircle,
  Bookmark,
  ArrowRight,
  TrendingUp,
  Award,
  Loader2,
  ThumbsDown,
} from "lucide-react";
import { OCCASIONS } from "@/constants";
import { OutfitType, WardrobeItemType, WeatherData, GeneratedOutfit } from "@/types";

interface EnrichedOutfit extends GeneratedOutfit {
  itemDetails: WardrobeItemType[];
}

interface OutfitsClientProps {
  savedOutfits: OutfitType[];
  userLocation: string | null;
  userStyle: string | null;
}

export function OutfitsClient({ savedOutfits, userLocation, userStyle }: OutfitsClientProps) {
  const [activeTab, setActiveTab] = useState<"generate" | "saved">("generate");
  const [occasion, setOccasion] = useState("CASUAL");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherRecommendation, setWeatherRecommendation] = useState("");
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [customCity, setCustomCity] = useState(userLocation || "New York");

  // Generator states
  const [generating, setGenerating] = useState(false);
  const [generatedOutfits, setGeneratedOutfits] = useState<EnrichedOutfit[]>([]);
  const [outfitError, setOutfitError] = useState("");

  // Saved closet states
  const [closet, setCloset] = useState<OutfitType[]>(savedOutfits);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [savingOutfitMap, setSavingOutfitMap] = useState<Record<string, boolean>>({});
  const [wornOutfitMap, setWornOutfitMap] = useState<Record<string, boolean>>({});

  // Fetch Weather on Mount / Location Change
  useEffect(() => {
    fetchWeather();
  }, []);

  const fetchWeather = async () => {
    setLoadingWeather(true);
    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(customCity)}`);
      const data = await res.json();
      if (res.ok) {
        setWeather(data.weather);
        setWeatherRecommendation(data.recommendation);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingWeather(false);
    }
  };

  // Generate Recommendations
  const handleGenerate = async () => {
    setGenerating(true);
    setOutfitError("");
    setGeneratedOutfits([]);

    const body = {
      occasion,
      style: userStyle,
      weather: weather
        ? {
            temp: weather.temp,
            condition: weather.condition,
            wind: weather.wind,
          }
        : null,
    };

    try {
      const res = await fetch("/api/outfits/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate outfits");

      setGeneratedOutfits(data.outfits);
    } catch (err: any) {
      console.error(err);
      setOutfitError(err.message || "Something went wrong.");
    } finally {
      setGenerating(false);
    }
  };

  // Save generated outfit to DB
  const handleSaveOutfit = async (outfit: EnrichedOutfit, index: number) => {
    const outfitKey = `gen-${index}`;
    setSavingOutfitMap((prev) => ({ ...prev, [outfitKey]: true }));

    const body = {
      name: outfit.name,
      occasion,
      description: outfit.weatherSuitability,
      reasoning: outfit.reasoning,
      styleScore: outfit.styleScore,
      weatherNote: outfit.weatherSuitability,
      itemIds: outfit.itemDetails.map((i) => i.id),
    };

    try {
      const res = await fetch("/api/outfits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const saved = await res.json();
      if (!res.ok) throw new Error(saved.error);

      // Append to closet list
      setCloset([saved, ...closet]);
      alert("Outfit saved to your Closet!");
    } catch (err) {
      console.error(err);
      alert("Failed to save outfit.");
    } finally {
      setSavingOutfitMap((prev) => ({ ...prev, [outfitKey]: false }));
    }
  };

  // Toggle Favorite
  const handleToggleFavorite = async (outfitId: string, isFav: boolean) => {
    try {
      const action = isFav ? "unfavorite" : "favorite";
      const res = await fetch("/api/favorite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outfitId, action }),
      });

      if (!res.ok) throw new Error("Favorite failed");

      // Update local closet state
      setCloset(
        closet.map((o) => {
          if (o.id === outfitId) {
            return {
              ...o,
              favorites: isFav ? [] : [{ id: "temp", userId: "temp", outfitId, wornCount: 0, createdAt: new Date() }],
            };
          }
          return o;
        })
      );
    } catch (err) {
      console.error(err);
    }
  };

  // Log Outfit Worn
  const handleMarkWorn = async (outfitId: string) => {
    setWornOutfitMap((prev) => ({ ...prev, [outfitId]: true }));
    try {
      const res = await fetch("/api/favorite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outfitId, action: "wear" }),
      });

      if (!res.ok) throw new Error("Wear logging failed");

      // Refresh wear list
      setCloset(
        closet.map((o) => {
          if (o.id === outfitId) {
            const hasFav = o.favorites && o.favorites.length > 0;
            return {
              ...o,
              favorites: hasFav
                ? [
                    {
                      ...o.favorites![0],
                      wornCount: o.favorites![0].wornCount + 1,
                      lastWornAt: new Date(),
                    },
                  ]
                : [],
            };
          }
          return o;
        })
      );
      alert("Worn logged! Items wear stats and Style DNA updated.");
    } catch (err) {
      console.error(err);
    } finally {
      setWornOutfitMap((prev) => ({ ...prev, [outfitId]: false }));
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Tabs */}
      <div className="flex bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-1 rounded-2xl max-w-sm mx-auto shadow-sm">
        <button
          onClick={() => setActiveTab("generate")}
          className={`flex-1 h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === "generate" ? "gradient-gold text-white" : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          AI Outfitter
        </button>
        <button
          onClick={() => setActiveTab("saved")}
          className={`flex-1 h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === "saved" ? "gradient-gold text-white" : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
          }`}
        >
          <Bookmark className="w-4 h-4" />
          Saved Closet
        </button>
      </div>

      {activeTab === "generate" ? (
        /* Generator Tab */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Inputs Column */}
          <div className="space-y-6 lg:col-span-1">
            {/* Occasion Selection */}
            <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-5 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[hsl(var(--muted-foreground))] flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Select Occasion
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {OCCASIONS.map((occ) => {
                  const selected = occasion === occ.value;
                  return (
                    <button
                      key={occ.value}
                      onClick={() => setOccasion(occ.value)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                        selected
                          ? "bg-[hsl(var(--gold)/0.1)] border-[hsl(var(--gold))] text-[hsl(var(--foreground))]"
                          : "border-[hsl(var(--border)/0.5)] hover:border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-base">{occ.icon}</span>
                        <div>
                          <span className="block text-xs font-bold">{occ.label}</span>
                          <span className="block text-[10px] opacity-70 mt-0.5">
                            {occ.description}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weather Widget */}
            <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-5 rounded-2xl space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[hsl(var(--muted-foreground))] flex items-center gap-2">
                  <CloudSun className="w-4 h-4" />
                  Local Weather
                </h3>
                {loadingWeather && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  className="flex-1 h-9 px-3 bg-[hsl(var(--muted)/0.3)] border border-[hsl(var(--border)/0.5)] rounded-lg text-xs outline-none focus:border-[hsl(var(--gold))]"
                />
                <button
                  onClick={fetchWeather}
                  className="h-9 px-3 rounded-lg border border-[hsl(var(--border)/0.5)] text-xs font-semibold hover:bg-[hsl(var(--muted))]"
                >
                  Fetch
                </button>
              </div>

              {weather && (
                <div className="pt-2">
                  <div className="flex items-center gap-4">
                    <div className="text-3xl font-extrabold font-['Outfit']">{weather.temp}°F</div>
                    <div>
                      <span className="block text-xs font-bold">{weather.condition}</span>
                      <span className="block text-[10px] text-[hsl(var(--muted-foreground))]">
                        Feels like {weather.feelsLike}°F
                      </span>
                    </div>
                  </div>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] leading-relaxed mt-3 bg-[hsl(var(--muted)/0.3)] p-2.5 rounded-lg">
                    {weatherRecommendation}
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full h-12 rounded-xl gradient-gold text-white font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:pointer-events-none"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Styling Outfits...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Curated Looks
                </>
              )}
            </button>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-2 space-y-6">
            {outfitError && (
              <div className="flex items-center gap-2 p-4 rounded-xl border border-red-950 bg-red-950/10 text-red-400 text-sm">
                <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                <p>{outfitError}</p>
              </div>
            )}

            {generatedOutfits.length > 0 ? (
              <div className="space-y-6">
                <h3 className="text-xl font-bold font-['Outfit']">Curated Wardrobe Recommendations</h3>
                {generatedOutfits.map((outfit, index) => {
                  const isSaving = savingOutfitMap[`gen-${index}`] || false;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-6 rounded-2xl shadow-sm space-y-4"
                    >
                      {/* Outfit Title Bar */}
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="text-lg font-bold font-['Outfit']">{outfit.name}</h4>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[hsl(var(--gold))] uppercase tracking-wider mt-1">
                            <Award className="w-3.5 h-3.5" /> Style Score: {outfit.styleScore}/100
                          </span>
                        </div>
                        <button
                          onClick={() => handleSaveOutfit(outfit, index)}
                          disabled={isSaving}
                          className="h-9 px-3 rounded-lg border border-[hsl(var(--border)/0.5)] text-xs font-semibold hover:bg-[hsl(var(--muted))] flex items-center gap-1"
                        >
                          {isSaving ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                          Save
                        </button>
                      </div>

                      {/* Items Row */}
                      <div className="grid grid-cols-3 md:grid-cols-4 gap-3 py-2">
                        {outfit.itemDetails.map((item) => (
                          <div key={item.id} className="text-center group relative">
                            <div className="aspect-[3/4] rounded-lg overflow-hidden bg-[hsl(var(--muted))] border border-[hsl(var(--border)/0.3)]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            <span className="block text-[10px] font-semibold truncate mt-1 text-[hsl(var(--foreground))]">
                              {item.name}
                            </span>
                            <span className="block text-[8px] text-[hsl(var(--muted-foreground))] uppercase truncate">
                              {item.color}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Reasonings */}
                      <div className="bg-[hsl(var(--muted)/0.3)] p-3 rounded-xl space-y-2 text-xs">
                        <div>
                          <span className="font-bold text-[hsl(var(--muted-foreground))] block uppercase text-[9px] tracking-wider">
                            Stylist Notes
                          </span>
                          <p className="text-[hsl(var(--foreground))] mt-0.5">{outfit.reasoning}</p>
                        </div>
                        <div>
                          <span className="font-bold text-[hsl(var(--muted-foreground))] block uppercase text-[9px] tracking-wider">
                            Weather Suitability
                          </span>
                          <p className="text-[hsl(var(--foreground))] mt-0.5">{outfit.weatherSuitability}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              /* Ready to curate fallback */
              <div className="border border-dashed border-[hsl(var(--border))] rounded-2xl py-24 text-center">
                <CloudSun className="w-12 h-12 text-[hsl(var(--gold))] mx-auto opacity-70 mb-4" />
                <h4 className="text-base font-bold">Awaiting Curation Selection</h4>
                <p className="text-xs text-[hsl(var(--muted-foreground))] max-w-xs mx-auto mt-1">
                  Choose an occasion, check the temperature, and click generate to build styled looks out of your wardrobe.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Saved Closet Tab */
        <div className="space-y-6">
          {/* Header filter */}
          <div className="flex items-center justify-between p-4 bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] rounded-2xl">
            <h3 className="text-sm font-bold font-['Outfit'] uppercase text-[hsl(var(--muted-foreground))] tracking-wider">
              Saved Looks Closet
            </h3>
            <button
              onClick={() => setFavoritesOnly(!favoritesOnly)}
              className={`h-9 px-3.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                favoritesOnly
                  ? "bg-red-500/10 border-red-500 text-red-500 hover:bg-red-500/15"
                  : "border-[hsl(var(--border)/0.5)] hover:bg-[hsl(var(--muted))]"
              }`}
            >
              <Heart className="w-4 h-4 fill-current" />
              Favorites Only
            </button>
          </div>

          {/* List Closet Outfits */}
          {closet.filter((o) => !favoritesOnly || (o.favorites && o.favorites.length > 0)).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {closet
                .filter((o) => !favoritesOnly || (o.favorites && o.favorites.length > 0))
                .map((outfit) => {
                  const isFav = !!(outfit.favorites && outfit.favorites.length > 0);
                  const wornCount = isFav ? outfit.favorites![0].wornCount : 0;
                  const lastWorn = isFav ? outfit.favorites![0].lastWornAt : null;
                  const loadingWear = wornOutfitMap[outfit.id] || false;

                  return (
                    <div
                      key={outfit.id}
                      className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-5 rounded-2xl relative shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        {/* Title Bar */}
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[hsl(var(--gold)/0.15)] text-[hsl(var(--gold))] font-bold uppercase tracking-wider">
                              {outfit.occasion}
                            </span>
                            <h4 className="text-base font-bold font-['Outfit'] mt-1">{outfit.name}</h4>
                          </div>

                          <div className="flex gap-2">
                            {/* Favorite Button */}
                            <button
                              onClick={() => handleToggleFavorite(outfit.id, isFav)}
                              className={`p-2 rounded-xl transition-colors ${
                                isFav
                                  ? "bg-red-500/15 text-red-500"
                                  : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-red-500"
                              }`}
                            >
                              <Heart className={`w-4.5 h-4.5 ${isFav ? "fill-current" : ""}`} />
                            </button>
                          </div>
                        </div>

                        {/* Items Grid */}
                        <div className="grid grid-cols-4 gap-2 my-4">
                          {outfit.items.map((oi) => (
                            <div key={oi.id} className="aspect-[3/4] rounded-lg overflow-hidden bg-[hsl(var(--muted))] border border-[hsl(var(--border)/0.3)]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={oi.wardrobeItem.imageUrl}
                                alt={oi.wardrobeItem.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                        </div>

                        {/* Styling notes */}
                        {outfit.reasoning && (
                          <p className="text-[11px] text-[hsl(var(--muted-foreground))] leading-relaxed bg-[hsl(var(--muted)/0.2)] p-3 rounded-lg">
                            {outfit.reasoning}
                          </p>
                        )}
                      </div>

                      {/* Wear Track actions */}
                      <div className="flex items-center justify-between border-t border-[hsl(var(--border)/0.4)] pt-4 mt-4 text-[10px] text-[hsl(var(--muted-foreground))]">
                        <div>
                          <span className="block font-semibold">Worn: {wornCount} times</span>
                          {lastWorn && (
                            <span className="block text-[8px] opacity-75">
                              Last worn: {new Date(lastWorn).toLocaleDateString()}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => handleMarkWorn(outfit.id)}
                          disabled={loadingWear}
                          className="h-8 px-3 rounded-lg border border-[hsl(var(--border)/0.5)] font-semibold hover:bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] transition-all flex items-center gap-1"
                        >
                          {loadingWear ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle className="w-3.5 h-3.5" />
                          )}
                          Log Worn
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            /* Closet Empty */
            <div className="border border-dashed border-[hsl(var(--border))] rounded-2xl py-20 text-center">
              <Bookmark className="w-12 h-12 text-[hsl(var(--muted-foreground))] mx-auto opacity-70 mb-3" />
              <h4 className="text-base font-bold">No Saved Outfits</h4>
              <p className="text-xs text-[hsl(var(--muted-foreground))] max-w-xs mx-auto mt-1">
                You haven't saved any generated looks to your Closet yet. Create some inside the outfitter tab!
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
