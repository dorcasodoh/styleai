"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Users,
  ShieldAlert,
  Loader2,
  TrendingUp,
  Award,
  Layers,
  ChevronDown,
  Lock,
  MessageSquare,
} from "lucide-react";
import { Shell } from "@/components/layout/shell";

interface UserRecord {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
  itemCount: number;
  outfitCount: number;
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({
    totalUsers: 0,
    totalItems: 0,
    totalOutfits: 0,
    averageItemsPerUser: 0,
  });
  const [users, setUsers] = useState<UserRecord[]>([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";
      if (!isAdmin) {
        setLoading(false);
        return;
      }
      fetchAdminStats();
    }
  }, [status, session]);

  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (res.ok) {
        setStats(data.stats);
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, currentRole: string) => {
    const nextRole = currentRole === "ADMIN" ? "USER" : "ADMIN";
    if (
      !confirm(
        `Are you sure you want to change this user's role to ${nextRole}?`
      )
    )
      return;

    try {
      const res = await fetch("/api/admin/stats", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: nextRole }),
      });

      if (res.ok) {
        setUsers(
          users.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
        );
        alert("User role updated successfully.");
      } else {
        const error = await res.json();
        throw new Error(error.error || "Role update failed");
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to update user role.");
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[hsl(var(--background))]">
        <Loader2 className="w-10 h-10 animate-spin text-[hsl(var(--gold))]" />
        <p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">Loading Admin Console...</p>
      </div>
    );
  }

  const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-6">
        <div className="text-center space-y-6 max-w-sm">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-['Outfit'] text-white">Access Denied</h2>
            <p className="text-xs text-zinc-400 mt-2">
              Only verified administrators can access the StyleAI back-office dashboard.
            </p>
          </div>
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full h-10 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs transition-all"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <Shell title="Back-Office Overview" description="Manage user directories, system statistics, and feedback.">
      <div className="space-y-8 stagger-children">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { label: "Total Platform Users", val: stats.totalUsers, icon: Users, color: "hsl(var(--gold))" },
            { label: "Clothing Digits", val: stats.totalItems, icon: Layers, color: "hsl(var(--accent))" },
            { label: "Looks Crafted", val: stats.totalOutfits, icon: TrendingUp, color: "hsl(var(--sage))" },
            { label: "Avg Items / User", val: stats.averageItemsPerUser, icon: Award, color: "cyan" },
          ].map((card) => (
            <div key={card.label} className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-5 rounded-2xl relative">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-[hsl(var(--muted-foreground))]">{card.label}</span>
                <div
                  className="p-2 rounded-xl"
                  style={{ backgroundColor: `${card.color}15`, color: card.color }}
                >
                  <card.icon className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-2xl font-bold font-['Outfit'] tracking-tight">{card.val}</h3>
            </div>
          ))}
        </div>

        {/* Users Table */}
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-[hsl(var(--border)/0.5)]">
            <h3 className="text-base font-bold font-['Outfit']">Registered Users Directory</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[hsl(var(--muted)/0.3)] border-b border-[hsl(var(--border)/0.5)] text-[hsl(var(--muted-foreground))] uppercase font-semibold">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Registered</th>
                  <th className="p-4 text-center">Items Count</th>
                  <th className="p-4 text-center">Outfits Created</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border)/0.5)]">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-[hsl(var(--muted)/0.15)] transition-colors">
                    <td className="p-4 font-semibold">{user.name || "Unnamed Stylist"}</td>
                    <td className="p-4 text-[hsl(var(--muted-foreground))]">{user.email}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          user.role === "ADMIN"
                            ? "bg-[hsl(var(--gold)/0.15)] text-[hsl(var(--gold))]"
                            : "bg-[hsl(var(--muted)/0.6)] text-[hsl(var(--foreground))]"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="p-4 text-[hsl(var(--muted-foreground))]">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-center font-bold">{user.itemCount}</td>
                    <td className="p-4 text-center font-bold">{user.outfitCount}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleRoleChange(user.id, user.role)}
                        className="h-8 px-3 rounded-lg border border-[hsl(var(--border)/0.5)] font-semibold hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--gold))]"
                      >
                        Toggle Role
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Feedback Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] p-5 rounded-2xl shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[hsl(var(--muted-foreground))] mb-4 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Latest User Feedbacks
            </h3>
            <div className="space-y-4">
              {[
                { name: "John Doe", text: "The vision recognition is scary good! Instantly recognized my black corduroy jacket.", date: "Today" },
                { name: "Jane Smith", text: "Wish there were more style archetype categories in the profile settings.", date: "Yesterday" },
                { name: "Robert Taylor", text: "Outfits recommended are highly weather accurate. Kept me warm on a windy London day.", date: "2 days ago" },
              ].map((fb, idx) => (
                <div key={idx} className="bg-[hsl(var(--muted)/0.25)] border border-[hsl(var(--border)/0.3)] p-3 rounded-xl space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] text-[hsl(var(--muted-foreground))] font-semibold">
                    <span>{fb.name}</span>
                    <span>{fb.date}</span>
                  </div>
                  <p className="text-xs leading-relaxed">{fb.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
