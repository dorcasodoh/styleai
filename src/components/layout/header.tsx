"use client";

import { useTheme } from "@/components/providers/theme-provider";
import { useSession, signOut } from "next-auth/react";
import { Sun, Moon, Bell, Search, LogOut, Settings } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { data: session } = useSession();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="sticky top-0 z-30 glass-strong">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Page Title */}
        <div>
          <h1 className="text-xl font-bold font-['Outfit'] tracking-tight">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">{description}</p>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <button className="p-2.5 rounded-xl hover:bg-[hsl(var(--muted))] transition-colors text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">
            <Search className="w-[18px] h-[18px]" />
          </button>

          {/* Notifications */}
          <button className="p-2.5 rounded-xl hover:bg-[hsl(var(--muted))] transition-colors text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] relative">
            <Bell className="w-[18px] h-[18px]" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-[hsl(var(--gold))] rounded-full pulse-dot" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="p-2.5 rounded-xl hover:bg-[hsl(var(--muted))] transition-colors text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
          >
            <motion.div
              key={resolvedTheme}
              initial={{ rotate: -30, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-[18px] h-[18px]" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </motion.div>
          </button>

          {/* User Menu */}
          <div className="relative ml-2">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 p-1.5 pr-3 rounded-xl hover:bg-[hsl(var(--muted))] transition-colors"
            >
              <div className="w-8 h-8 rounded-lg gradient-gold flex items-center justify-center text-white font-semibold text-sm">
                {session?.user?.name?.[0]?.toUpperCase() || "S"}
              </div>
              <span className="text-sm font-medium hidden md:block">
                {session?.user?.name || "Guest"}
              </span>
            </button>

            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowUserMenu(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--popover))] shadow-xl z-50 overflow-hidden"
                >
                  <div className="p-3 border-b border-[hsl(var(--border))]">
                    <p className="text-sm font-medium">{session?.user?.name || "Guest"}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">
                      {session?.user?.email || "demo@styleai.com"}
                    </p>
                  </div>
                  <div className="p-1">
                    <a
                      href="/profile"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-[hsl(var(--muted))] transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </a>
                    <button
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))] transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
