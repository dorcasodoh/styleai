"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  Grid,
  List,
  Plus,
  Upload,
  X,
  Loader2,
  Trash2,
  Edit2,
  Info,
  Calendar,
  Layers,
  ChevronDown,
} from "lucide-react";
import { CATEGORIES, COLORS, FORMALITY_LEVELS, SEASONS } from "@/constants";
import { WardrobeItemType, Category } from "@/types";

interface WardrobeClientProps {
  initialItems: WardrobeItemType[];
}

export function WardrobeClient({ initialItems }: WardrobeClientProps) {
  const [items, setItems] = useState<WardrobeItemType[]>(initialItems);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedFormality, setSelectedFormality] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WardrobeItemType | null>(null);

  // Form State for Adding/Editing
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [formImage, setFormImage] = useState("");
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<Category>("SHIRTS");
  const [formColor, setFormColor] = useState("Black");
  const [formMaterial, setFormMaterial] = useState("");
  const [formPattern, setFormPattern] = useState("Solid");
  const [formStyle, setFormStyle] = useState("Classic");
  const [formSeason, setFormSeason] = useState<string[]>(["SPRING", "SUMMER"]);
  const [formFormality, setFormFormality] = useState("CASUAL");
  const [formBrand, setFormBrand] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // Sorting State
  const [sortField, setSortField] = useState<"createdAt" | "name" | "wearCount">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Filtered items
  const filteredItems = items
    .filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.brand?.toLowerCase().includes(search.toLowerCase()) ||
        item.notes?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "ALL" || item.category === selectedCategory;
      const matchesFormality = selectedFormality === "ALL" || item.formality === selectedFormality;
      return matchesSearch && matchesCategory && matchesFormality;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === "createdAt") {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortField === "name") {
        comparison = a.name.localeCompare(b.name);
      } else if (sortField === "wearCount") {
        comparison = a.wearCount - b.wearCount;
      }
      return sortOrder === "desc" ? -comparison : comparison;
    });

  // Handle Photo Upload & AI analysis
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      // 1. Upload file
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error || "Upload failed");

      setFormImage(uploadData.imageUrl);
      setUploading(false);
      setAnalyzing(true);

      // 2. Trigger AI Analysis
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: uploadData.imageUrl }),
      });
      const analysis = await analyzeRes.json();
      if (!analyzeRes.ok) throw new Error(analysis.error || "Analysis failed");

      // 3. Pre-fill form from AI results
      setFormCategory(analysis.category);
      setFormColor(analysis.color);
      setFormMaterial(analysis.material || "");
      setFormPattern(analysis.pattern || "Solid");
      setFormStyle(analysis.style || "Classic");
      setFormSeason(analysis.season || ["SPRING"]);
      setFormFormality(analysis.formality || "CASUAL");

      // Auto-name if blank
      setFormName(`${analysis.color} ${analysis.category.toLowerCase()}`);
    } catch (err) {
      console.error(err);
      alert("AI Analysis completed with default values.");
      setFormName(file.name.split(".")[0]);
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formImage || !formName) return;

    setSaving(true);
    const body = {
      imageUrl: formImage,
      name: formName,
      category: formCategory,
      color: formColor,
      material: formMaterial,
      pattern: formPattern,
      style: formStyle,
      season: formSeason,
      formality: formFormality,
      brand: formBrand,
      notes: formNotes,
    };

    try {
      const res = await fetch("/api/wardrobe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const newItem = await res.json();
      if (!res.ok) throw new Error(newItem.error);

      setItems([newItem, ...items]);
      setIsAddOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert("Failed to save wardrobe item.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this item from your wardrobe?")) return;
    try {
      const res = await fetch(`/api/wardrobe/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setItems(items.filter((i) => i.id !== id));
      setSelectedItem(null);
    } catch (err) {
      console.error(err);
      alert("Failed to delete item.");
    }
  };

  const resetForm = () => {
    setFormImage("");
    setFormName("");
    setFormCategory("SHIRTS");
    setFormColor("Black");
    setFormMaterial("");
    setFormPattern("Solid");
    setFormStyle("Classic");
    setFormSeason(["SPRING", "SUMMER"]);
    setFormFormality("CASUAL");
    setFormBrand("");
    setFormNotes("");
  };

  return (
    <div className="space-y-6">
      {/* Search & Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-4 rounded-2xl shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 w-4.5 h-4.5 text-[hsl(var(--muted-foreground))]" />
          <input
            type="text"
            placeholder="Search wardrobe by name, brand, or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-[hsl(var(--muted)/0.3)] border border-[hsl(var(--border)/0.6)] rounded-xl text-sm focus:border-[hsl(var(--gold))] focus:ring-1 focus:ring-[hsl(var(--gold))] outline-none transition-all placeholder:text-[hsl(var(--muted-foreground))]"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Sorting */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--muted-foreground))]">
            <span>Sort:</span>
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as any)}
              className="bg-transparent border-none outline-none font-bold text-[hsl(var(--foreground))] cursor-pointer"
            >
              <option value="createdAt">Date Added</option>
              <option value="name">Name</option>
              <option value="wearCount">Wear Count</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="p-1.5 hover:bg-[hsl(var(--muted))] rounded-lg text-[hsl(var(--foreground))]"
            >
              {sortOrder === "asc" ? "↑" : "↓"}
            </button>
          </div>

          <div className="h-5 w-[1px] bg-[hsl(var(--border))]" />

          {/* Grid/List Toggle */}
          <div className="flex items-center bg-[hsl(var(--muted)/0.4)] p-0.5 rounded-lg border border-[hsl(var(--border)/0.5)]">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "grid" ? "bg-[hsl(var(--card))] shadow-sm text-[hsl(var(--gold))]" : "text-[hsl(var(--muted-foreground))]"
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "list" ? "bg-[hsl(var(--card))] shadow-sm text-[hsl(var(--gold))]" : "text-[hsl(var(--muted-foreground))]"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Digitize Button */}
          <button
            onClick={() => {
              resetForm();
              setIsAddOpen(true);
            }}
            className="h-10 px-4 rounded-xl gradient-gold text-white font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4.5 h-4.5" />
            Digitize Clothing
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCategory("ALL")}
          className={`h-9 px-4 rounded-xl text-xs font-semibold shrink-0 transition-all ${
            selectedCategory === "ALL"
              ? "bg-[hsl(var(--foreground))] text-[hsl(var(--background))]"
              : "bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
          }`}
        >
          All Items
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`h-9 px-4 rounded-xl text-xs font-semibold shrink-0 transition-all flex items-center gap-1.5 ${
              selectedCategory === cat.value
                ? "bg-[hsl(var(--foreground))] text-[hsl(var(--background))]"
                : "bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
            }`}
          >
            <span>{cat.icon}</span>
            {cat.label}
          </button>
        ))}
      </div>

      {/* Items Container */}
      {filteredItems.length > 0 ? (
        viewMode === "grid" ? (
          /* Grid View */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                onClick={() => setSelectedItem(item)}
                className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] rounded-2xl overflow-hidden card-hover cursor-pointer group"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[hsl(var(--muted)/0.3)] relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  {item.wearCount > 0 && (
                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-white">
                      Worn {item.wearCount}x
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 flex gap-1 flex-wrap">
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-md text-white font-medium uppercase tracking-wider">
                      {item.formality.replace("_", " ")}
                    </span>
                  </div>
                </div>
                <div className="p-3.5">
                  <h4 className="text-sm font-semibold truncate group-hover:text-[hsl(var(--gold))] transition-colors">
                    {item.name}
                  </h4>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5 truncate flex items-center gap-1.5">
                    <span>{item.brand || "Unbranded"}</span>
                    <span>•</span>
                    <span>{item.color}</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] rounded-2xl overflow-hidden divide-y divide-[hsl(var(--border)/0.5)]">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="flex items-center gap-4 p-4 hover:bg-[hsl(var(--muted)/0.2)] transition-colors cursor-pointer"
              >
                <div className="w-12 h-16 rounded-lg overflow-hidden bg-[hsl(var(--muted))] shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold truncate">{item.name}</h4>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">
                    {item.category} • {item.color} • {item.brand || "Unbranded"}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold text-[hsl(var(--muted-foreground))] text-right">
                  <div>
                    <span className="block text-[hsl(var(--foreground))]">Worn {item.wearCount} times</span>
                    {item.lastWornAt && (
                      <span className="block text-[10px] text-[hsl(var(--muted-foreground))]">
                        Last: {new Date(item.lastWornAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <span className="px-2.5 py-1.5 rounded-lg bg-[hsl(var(--muted)/0.6)] uppercase tracking-wider text-[10px] text-[hsl(var(--foreground))]">
                    {item.formality.replace("_", " ")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Empty Closet State */
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] rounded-2xl py-20 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[hsl(var(--gold)/0.1)] flex items-center justify-center mx-auto text-[hsl(var(--gold))] mb-4">
            <Layers className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold font-['Outfit']">Your Closet is Empty</h3>
          <p className="text-sm text-[hsl(var(--muted-foreground))] max-w-sm mx-auto mt-1">
            Digitize your wardrobe to get weather-aware outfit suggestions and chat with your AI fashion assistant.
          </p>
          <button
            onClick={() => setIsAddOpen(true)}
            className="mt-6 inline-flex h-10 px-4 rounded-xl gradient-gold text-white font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all items-center gap-1.5"
          >
            <Plus className="w-4.5 h-4.5" />
            Add First Item
          </button>
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.8)] w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--border)/0.5)] shrink-0">
                <h3 className="text-lg font-bold font-['Outfit']">Digitize Wardrobe Item</h3>
                <button
                  onClick={() => setIsAddOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Photo Drag & Drop / Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-2">
                      Clothing Photo
                    </label>
                    <div className="aspect-[3/4] border-2 border-dashed border-[hsl(var(--border))] rounded-2xl flex flex-col items-center justify-center p-4 text-center bg-[hsl(var(--muted)/0.15)] relative overflow-hidden group">
                      {formImage ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={formImage} alt="Preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setFormImage("")}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : uploading ? (
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--gold))]" />
                          <span className="text-xs text-[hsl(var(--muted-foreground))]">Uploading photo...</span>
                        </div>
                      ) : analyzing ? (
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--gold))]" />
                          <span className="text-xs text-[hsl(var(--muted-foreground))]">AI Analysing properties...</span>
                        </div>
                      ) : (
                        <div className="space-y-2 cursor-pointer relative w-full h-full flex flex-col items-center justify-center">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <div className="w-12 h-12 rounded-xl bg-[hsl(var(--gold)/0.1)] flex items-center justify-center text-[hsl(var(--gold))] mx-auto group-hover:scale-105 transition-transform">
                            <Upload className="w-6 h-6" />
                          </div>
                          <p className="text-xs font-semibold text-[hsl(var(--foreground))]">Upload clothing image</p>
                          <p className="text-[10px] text-[hsl(var(--muted-foreground))]">AI will analyze category, colors, pattern</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Fields Column */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                        Item Name
                      </label>
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Silk Blazer"
                        className="w-full h-10 px-3.5 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none placeholder:text-[hsl(var(--muted-foreground))]"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                          Category
                        </label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value as Category)}
                          className="w-full h-10 px-3 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                          Color
                        </label>
                        <select
                          value={formColor}
                          onChange={(e) => setFormColor(e.target.value)}
                          className="w-full h-10 px-3 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                        >
                          {COLORS.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.value}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                          Formality
                        </label>
                        <select
                          value={formFormality}
                          onChange={(e) => setFormFormality(e.target.value)}
                          className="w-full h-10 px-3 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                        >
                          {FORMALITY_LEVELS.map((f) => (
                            <option key={f.value} value={f.value}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                          Pattern
                        </label>
                        <input
                          type="text"
                          value={formPattern}
                          onChange={(e) => setFormPattern(e.target.value)}
                          placeholder="e.g. Solid, Plaid"
                          className="w-full h-10 px-3.5 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                          Material
                        </label>
                        <input
                          type="text"
                          value={formMaterial}
                          onChange={(e) => setFormMaterial(e.target.value)}
                          placeholder="e.g. Cotton, Linen"
                          className="w-full h-10 px-3.5 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                          Brand
                        </label>
                        <input
                          type="text"
                          value={formBrand}
                          onChange={(e) => setFormBrand(e.target.value)}
                          placeholder="e.g. Gucci, Levi's"
                          className="w-full h-10 px-3.5 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                        Style Category
                      </label>
                      <input
                        type="text"
                        value={formStyle}
                        onChange={(e) => setFormStyle(e.target.value)}
                        placeholder="e.g. Streetwear, Elegant"
                        className="w-full h-10 px-3.5 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-2">
                    Suitable Seasons
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {SEASONS.map((s) => {
                      const selected = formSeason.includes(s.value);
                      return (
                        <button
                          key={s.value}
                          type="button"
                          onClick={() => {
                            if (selected) {
                              setFormSeason(formSeason.filter((v) => v !== s.value));
                            } else {
                              setFormSeason([...formSeason, s.value]);
                            }
                          }}
                          className={`h-9 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                            selected
                              ? "bg-[hsl(var(--gold)/0.15)] border-[hsl(var(--gold))] text-[hsl(var(--gold))]"
                              : "border-[hsl(var(--border)/0.5)] hover:border-[hsl(var(--border))]"
                          }`}
                        >
                          <span>{s.icon}</span>
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider mb-1.5">
                    Styling Notes
                  </label>
                  <textarea
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="Describe how to style this, pairing options, or specific fit instructions..."
                    className="w-full h-20 p-3 bg-[hsl(var(--muted)/0.2)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none resize-none placeholder:text-[hsl(var(--muted-foreground))]"
                  />
                </div>

                {/* Submit Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-[hsl(var(--border)/0.5)]">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="h-10 px-4 rounded-xl border border-[hsl(var(--border)/0.5)] text-xs font-semibold hover:bg-[hsl(var(--muted))]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || !formImage}
                    className="h-10 px-4 rounded-xl gradient-gold text-white font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save Curated Item
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Item Detail Drawer/Drawer Slide-out */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
            {/* Click outside to close */}
            <div className="absolute inset-0" onClick={() => setSelectedItem(null)} />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="bg-[hsl(var(--card))] border-l border-[hsl(var(--border)/0.8)] w-full max-w-md h-full relative z-10 flex flex-col shadow-2xl overflow-hidden"
            >
              {/* Image Preview */}
              <div className="aspect-[3/4] overflow-hidden bg-[hsl(var(--muted))] relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selectedItem.imageUrl} alt={selectedItem.name} className="w-full h-full object-cover" />
                <button
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-4 left-4 p-2 rounded-xl bg-black/60 backdrop-blur-md text-white hover:bg-black/80 shadow-md"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
                <div className="absolute bottom-4 right-4 bg-black/75 backdrop-blur-md px-3.5 py-1.5 rounded-xl text-xs font-bold text-white shadow-md">
                  Worn {selectedItem.wearCount} times
                </div>
              </div>

              {/* Detail Contents */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <h3 className="text-xl font-bold font-['Outfit']">{selectedItem.name}</h3>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] font-semibold uppercase tracking-wider mt-1 text-[hsl(var(--gold))]">
                    {selectedItem.brand || "Unbranded Curator"}
                  </p>
                </div>

                {/* Attributes Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Category", val: selectedItem.category },
                    { label: "Color", val: selectedItem.color },
                    { label: "Formality", val: selectedItem.formality.replace("_", " ") },
                    { label: "Pattern", val: selectedItem.pattern || "Solid" },
                    { label: "Material", val: selectedItem.material || "Unspecified" },
                    { label: "Style Profile", val: selectedItem.style || "Classic" },
                  ].map((attr) => (
                    <div key={attr.label} className="bg-[hsl(var(--muted)/0.25)] border border-[hsl(var(--border)/0.3)] p-3 rounded-xl">
                      <span className="block text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-wider font-semibold">
                        {attr.label}
                      </span>
                      <span className="text-xs font-bold mt-0.5 block">{attr.val}</span>
                    </div>
                  ))}
                </div>

                {/* Seasons */}
                <div>
                  <span className="block text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-wider font-semibold mb-2">
                    Seasons Suitable
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(selectedItem.season ? JSON.parse(selectedItem.season) : ["SPRING"]).map((s: string) => (
                      <span
                        key={s}
                        className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-[hsl(var(--muted)/0.5)] border border-[hsl(var(--border)/0.5)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Styling Notes */}
                {selectedItem.notes && (
                  <div className="bg-[hsl(var(--muted)/0.25)] border border-[hsl(var(--border)/0.3)] p-4 rounded-xl">
                    <span className="block text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-wider font-semibold mb-1">
                      Styling Insights
                    </span>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed">
                      {selectedItem.notes}
                    </p>
                  </div>
                )}

                {/* Time Log */}
                <div className="text-[10px] text-[hsl(var(--muted-foreground))] flex items-center justify-between pt-4 border-t border-[hsl(var(--border)/0.5)]">
                  <span>Digitized: {new Date(selectedItem.createdAt).toLocaleDateString()}</span>
                  {selectedItem.lastWornAt && (
                    <span>Last Worn: {new Date(selectedItem.lastWornAt).toLocaleDateString()}</span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-[hsl(var(--muted)/0.15)] border-t border-[hsl(var(--border)/0.5)] flex gap-3 shrink-0">
                <button
                  onClick={() => handleDelete(selectedItem.id)}
                  className="flex-1 h-10 rounded-xl border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold"
                >
                  <Trash2 className="w-4 h-4" />
                  Discard Item
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
