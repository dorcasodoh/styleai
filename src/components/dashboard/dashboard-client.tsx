"use client";

import { motion } from "framer-motion";
import {
  Shirt,
  Sparkles,
  Heart,
  TrendingUp,
  Award,
  Calendar,
  Layers,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, PieChart, Pie, Tooltip } from "recharts";
import { DashboardStats, StyleDNA } from "@/types";

interface DashboardClientProps {
  stats: DashboardStats;
  styleDna: StyleDNA | null;
  userName: string;
}

export function DashboardClient({ stats, styleDna, userName }: DashboardClientProps) {
  // Chart Colors matching our luxury style guides
  const CHART_COLORS = ["#D4AF37", "#E6C653", "#B38F1B", "#8C6E12", "#664E0B", "#F5F5DC"];

  return (
    <div className="space-y-8 stagger-children">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950 p-6 md:p-8 rounded-2xl border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[hsl(var(--gold)/0.03)] rounded-full blur-[60px]" />
        <div className="relative z-10">
          <h2 className="text-2xl md:text-3xl font-bold font-['Outfit'] tracking-tight text-white">
            Bonjour, {userName || "Stylist"}
          </h2>
          <p className="text-zinc-400 mt-1 text-sm md:text-base">
            Your wardrobe is curated, and your style profile is updated. Here is your style dashboard.
          </p>
        </div>
        <Link
          href="/outfits"
          className="relative z-10 inline-flex items-center gap-2 self-start md:self-center h-10 px-4 rounded-xl gradient-gold text-white font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all"
        >
          <Sparkles className="w-4 h-4" />
          Generate Outfit
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          {
            title: "Wardrobe Items",
            value: stats.totalItems,
            icon: Shirt,
            color: "hsl(var(--gold))",
            desc: "Digitized items",
          },
          {
            title: "Outfit Collections",
            value: stats.totalOutfits,
            icon: Sparkles,
            color: "hsl(var(--accent))",
            desc: "Custom looks generated",
          },
          {
            title: "Favorite Looks",
            value: stats.favoriteCount,
            icon: Heart,
            color: "red",
            desc: "Saved in closet",
          },
          {
            title: "Weekly Wear Rate",
            value: `${stats.itemsWornThisWeek}%`,
            icon: TrendingUp,
            color: "hsl(var(--sage))",
            desc: "Items worn recently",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.title}
            className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-5 rounded-2xl card-hover relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs md:text-sm font-medium text-[hsl(var(--muted-foreground))]">
                {stat.title}
              </span>
              <div
                className="p-2 rounded-xl"
                style={{ backgroundColor: `${stat.color}15`, color: stat.color }}
              >
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <h3 className="text-2xl md:text-3xl font-bold font-['Outfit'] tracking-tight">
              {stat.value}
            </h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">{stat.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Double Column Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Style DNA Card */}
        <div className="lg:col-span-1 bg-zinc-950 text-white p-6 rounded-2xl border border-white/5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[hsl(var(--gold)/0.03)] rounded-full blur-[40px]" />
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Award className="w-5 h-5 text-[hsl(var(--gold))]" />
              <h3 className="text-lg font-bold font-['Outfit'] uppercase tracking-wider text-zinc-300">
                Style DNA
              </h3>
            </div>
            {styleDna ? (
              <div className="space-y-6">
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-widest">Archetype</p>
                  <p className="text-xl font-bold font-['Outfit'] text-[hsl(var(--gold-light))] mt-1">
                    {styleDna.primary}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">Influence: {styleDna.secondary}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-widest">Palette</p>
                  <p className="text-base font-semibold text-zinc-200 mt-1">{styleDna.palette}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-widest mb-2">Traits</p>
                  <div className="flex flex-wrap gap-2">
                    {styleDna.traits.map((trait) => (
                      <span
                        key={trait}
                        className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300"
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-zinc-500">Recalculate or upload more clothing items to unlock your Style DNA.</p>
                <Link
                  href="/profile"
                  className="mt-4 inline-flex text-xs font-semibold text-[hsl(var(--gold))] hover:underline"
                >
                  Configure Style Profile &rarr;
                </Link>
              </div>
            )}
          </div>
          <div className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center text-xs text-zinc-500">
            <span>Accepted Rate</span>
            <span className="font-semibold text-zinc-300">
              {stats.totalOutfits > 0
                ? Math.round(
                    ((stats.favoriteCount * 2) / (stats.totalOutfits || 1)) * 100
                  )
                : 0}
              %
            </span>
          </div>
        </div>

        {/* Categories Distribution */}
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-6 rounded-2xl lg:col-span-2">
          <h3 className="text-lg font-bold font-['Outfit'] mb-6">Wardrobe Breakdown</h3>
          <div className="h-[250px] w-full">
            {stats.categoryDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryDistribution} margin={{ left: -20 }}>
                  <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--gold))" radius={[8, 8, 0, 0]}>
                    {stats.categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[hsl(var(--muted-foreground))]">
                No data available. Add items to your wardrobe.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wardrobe Breakdown and Color Wheels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colors Wheel */}
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-6 rounded-2xl lg:col-span-1">
          <h3 className="text-lg font-bold font-['Outfit'] mb-4">Color Palette</h3>
          <div className="h-[200px] w-full flex justify-center items-center">
            {stats.colorDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.colorDistribution}
                    dataKey="count"
                    nameKey="color"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {stats.colorDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                      borderRadius: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-sm text-[hsl(var(--muted-foreground))]">No colors. Add items to unlock.</div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4">
            {stats.colorDistribution.slice(0, 6).map((c, i) => (
              <div key={c.color} className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))]">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                <span className="truncate">{c.color}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Most Worn Items */}
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-6 rounded-2xl lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold font-['Outfit']">Most Worn Pieces</h3>
            <Link
              href="/wardrobe"
              className="text-xs font-semibold text-[hsl(var(--gold))] hover:underline flex items-center gap-0.5"
            >
              View Closet <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {stats.mostWornItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.mostWornItems.map((item) => (
                <div key={item.id} className="group relative">
                  <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[hsl(var(--muted))] border border-[hsl(var(--border)/0.3)] relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-white">
                      Worn {item.wearCount}x
                    </div>
                  </div>
                  <h4 className="text-xs font-semibold mt-2 truncate">{item.name}</h4>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] truncate">
                    {item.category} • {item.color}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[hsl(var(--muted-foreground))]">
              No worn items yet. Generate and log an outfit to track item frequencies.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
