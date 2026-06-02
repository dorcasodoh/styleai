"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  User,
  Settings,
  Sliders,
  MapPin,
  Sparkles,
  Award,
  Loader2,
  CheckCircle,
  HelpCircle,
  Tag,
  Palette,
} from "lucide-react";
import { Shell } from "@/components/layout/shell";
import { COLORS, STYLE_TYPES } from "@/constants";
import { UserProfile, StyleDNA } from "@/types";

export default function ProfilePage() {
  const { status, data: session, update } = useSession();
  const router = useRouter();

  // Data States
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recalculating, setRecalculating] = useState(false);

  // Form inputs
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [preferredStyle, setPreferredStyle] = useState("Minimalist");
  const [location, setLocation] = useState("New York");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [sizeTop, setSizeTop] = useState("");
  const [sizeBottom, setSizeBottom] = useState("");
  const [sizeShoes, setSizeShoes] = useState("");

  // Stats / DNA state
  const [styleProfile, setStyleProfile] = useState<any>(null);
  const [dna, setDna] = useState<StyleDNA | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchProfile();
    }
  }, [status]);

  const fetchProfile = async () => {
    setProfileLoading(true);
    try {
      const res = await fetch("/api/profile");
      const data = await res.json();
      if (res.ok && data.user) {
        setName(data.user.name || "");
        setGender(data.user.gender || "");
        setPreferredStyle(data.user.preferredStyle || "Minimalist");
        setLocation(data.user.location || "New York");

        // Parse colors
        if (data.user.favoriteColors) {
          try {
            setSelectedColors(JSON.parse(data.user.favoriteColors));
          } catch (e) {
            setSelectedColors([]);
          }
        }

        // Parse sizes
        if (data.user.clothingSizes) {
          try {
            const sizes = JSON.parse(data.user.clothingSizes);
            setSizeTop(sizes.top || "");
            setSizeBottom(sizes.bottom || "");
            setSizeShoes(sizes.shoes || "");
          } catch (e) {
            // ignore
          }
        }

        setStyleProfile(data.styleProfile);
        if (data.styleProfile?.styleDna) {
          setDna(JSON.parse(data.styleProfile.styleDna));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const body = {
      name,
      gender,
      preferredStyle,
      location,
      favoriteColors: selectedColors,
      clothingSizes: {
        top: sizeTop,
        bottom: sizeBottom,
        shoes: sizeShoes,
      },
    };

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Update nextauth session name
      await update({ name });

      setStyleProfile(data.styleProfile);
      if (data.styleProfile?.styleDna) {
        setDna(JSON.parse(data.styleProfile.styleDna));
      }
      alert("Settings saved successfully.");
    } catch (err) {
      console.error(err);
      alert("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleRecalculateDna = async () => {
    setRecalculating(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          gender,
          preferredStyle,
          location,
          favoriteColors: selectedColors,
          clothingSizes: {
            top: sizeTop,
            bottom: sizeBottom,
            shoes: sizeShoes,
          },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStyleProfile(data.styleProfile);
        if (data.styleProfile?.styleDna) {
          setDna(JSON.parse(data.styleProfile.styleDna));
        }
        alert("Style DNA successfully calculated!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRecalculating(false);
    }
  };

  const toggleColor = (color: string) => {
    if (selectedColors.includes(color)) {
      setSelectedColors(selectedColors.filter((c) => c !== color));
    } else {
      setSelectedColors([...selectedColors, color]);
    }
  };

  if (status === "loading" || profileLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[hsl(var(--background))]">
        <Loader2 className="w-10 h-10 animate-spin text-[hsl(var(--gold))]" />
        <p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">Loading Settings...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <Shell title="Settings & DNA" description="Curate your fit sizes, style preferences, and view your AI Style DNA.">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-6 rounded-2xl shadow-sm space-y-6">
            <h3 className="text-lg font-bold font-['Outfit'] flex items-center gap-2 border-b border-[hsl(var(--border)/0.5)] pb-3">
              <Settings className="w-5 h-5 text-[hsl(var(--gold))]" />
              Personal Styling Profile
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full h-10 px-3.5 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                  Gender Expression
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full h-10 px-3 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Masculine</option>
                  <option value="Female">Feminine</option>
                  <option value="Non-binary">Androgynous / Unisex</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                  Location (for weather syncing)
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Paris, New York"
                    className="w-full h-10 pl-10 pr-4 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                  Preferred Style Type
                </label>
                <select
                  value={preferredStyle}
                  onChange={(e) => setPreferredStyle(e.target.value)}
                  className="w-full h-10 px-3 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                >
                  {STYLE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sizing presets */}
            <div>
              <h4 className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-3">
                Fit & Sizes
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] text-[hsl(var(--muted-foreground))] mb-1">Tops / Shirts</label>
                  <input
                    type="text"
                    value={sizeTop}
                    onChange={(e) => setSizeTop(e.target.value)}
                    placeholder="e.g. M, 39"
                    className="w-full h-10 px-3 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[hsl(var(--muted-foreground))] mb-1">Bottoms / Pants</label>
                  <input
                    type="text"
                    value={sizeBottom}
                    onChange={(e) => setSizeBottom(e.target.value)}
                    placeholder="e.g. 32W 32L"
                    className="w-full h-10 px-3 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[hsl(var(--muted-foreground))] mb-1">Footwear / Shoes</label>
                  <input
                    type="text"
                    value={sizeShoes}
                    onChange={(e) => setSizeShoes(e.target.value)}
                    placeholder="e.g. 10.5, 44"
                    className="w-full h-10 px-3 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Color Palette Preferences */}
            <div>
              <h4 className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-3 flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Favorite Color Palette
              </h4>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {COLORS.map((c) => {
                  const selected = selectedColors.includes(c.value);
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => toggleColor(c.value)}
                      className={`h-9 rounded-xl border text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                        selected
                          ? "bg-[hsl(var(--gold)/0.15)] border-[hsl(var(--gold))] text-[hsl(var(--foreground))]"
                          : "border-[hsl(var(--border)/0.5)] hover:border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]"
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10" style={{ backgroundColor: c.hex }} />
                      <span className="truncate">{c.value}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end pt-4 border-t border-[hsl(var(--border)/0.5)]">
              <button
                type="submit"
                disabled={saving}
                className="h-10 px-5 rounded-xl gradient-gold text-white font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>

        {/* Style DNA Column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-zinc-950 text-white p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between h-full min-h-[350px]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[hsl(var(--gold)/0.03)] rounded-full blur-[50px]" />
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                <Award className="w-5 h-5 text-[hsl(var(--gold))]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
                  AI Style DNA Analyzer
                </h3>
              </div>

              {dna ? (
                <div className="space-y-6">
                  <div>
                    <span className="block text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                      Archetype Archetype
                    </span>
                    <p className="text-xl font-bold font-['Outfit'] text-[hsl(var(--gold-light))] mt-1">
                      {dna.primary}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">Influence: {dna.secondary}</p>
                  </div>

                  <div>
                    <span className="block text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                      Palette Preference
                    </span>
                    <p className="text-xs font-semibold text-zinc-200 mt-1">{dna.palette}</p>
                  </div>

                  <div>
                    <span className="block text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-2">
                      Aesthetic Traits
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {dna.traits.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-zinc-500 text-xs">
                  Upload clothing items and generate styled outfits to reveal your Style DNA.
                </div>
              )}
            </div>

            <button
              onClick={handleRecalculateDna}
              disabled={recalculating}
              className="relative z-10 w-full h-10 mt-8 rounded-xl border border-white/10 hover:bg-white/5 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {recalculating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Analyzing Wardrobe...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Recalculate Style DNA
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </Shell>
  );
}
