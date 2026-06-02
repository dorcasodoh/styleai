"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { MobileNav } from "./mobile-nav";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShellProps {
  children: React.ReactNode;
  title: string;
  description?: string;
}

export function Shell({ children, title, description }: ShellProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[hsl(var(--background))]">
        <Loader2 className="w-10 h-10 animate-spin text-[hsl(var(--gold))]" />
        <p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">Loading your wardrobe...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";

  return (
    <div className="min-h-screen flex bg-[hsl(var(--background))]">
      {/* Sidebar - Desktop */}
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        isAdmin={isAdmin}
      />

      {/* Main Content Area */}
      <div
        className={cn(
          "flex-1 flex flex-col min-h-screen transition-all duration-300 pb-20 lg:pb-0",
          collapsed ? "lg:pl-[72px]" : "lg:pl-[260px]"
        )}
      >
        {/* Header */}
        <Header title={title} description={description} />

        {/* Dynamic Page Content */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full animate-fade-in-up">
          {children}
        </main>

        {/* Bottom Nav - Mobile */}
        <MobileNav />
      </div>
    </div>
  );
}
