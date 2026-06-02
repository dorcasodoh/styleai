import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { Shell } from "@/components/layout/shell";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { DashboardStats, StyleDNA, Category } from "@/types";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;

  // 1. Fetch user profile
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true },
  });

  // 2. Fetch StyleProfile
  const profile = await prisma.styleProfile.findUnique({
    where: { userId },
  });

  // 3. Fetch Wardrobe Counts & Stats
  const [totalItems, totalOutfits, favoriteCount] = await Promise.all([
    prisma.wardrobeItem.count({ where: { userId } }),
    prisma.outfit.count({ where: { userId } }),
    prisma.favorite.count({ where: { userId } }),
  ]);

  // 4. Fetch most worn items
  const mostWornItemsRaw = await prisma.wardrobeItem.findMany({
    where: { userId, wearCount: { gt: 0 } },
    orderBy: { wearCount: "desc" },
    take: 4,
  });

  const mostWornItems = mostWornItemsRaw.map((item) => ({
    ...item,
    category: item.category as Category,
  }));

  // 5. Fetch recent outfits
  const recentOutfitsRaw = await prisma.outfit.findMany({
    where: { userId },
    include: {
      items: {
        include: { wardrobeItem: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  const recentOutfits = recentOutfitsRaw.map((outfit) => ({
    ...outfit,
    occasion: outfit.occasion as any,
    items: outfit.items.map((oi) => ({
      ...oi,
      wardrobeItem: {
        ...oi.wardrobeItem,
        category: oi.wardrobeItem.category as Category,
      },
    })),
  }));

  // 6. Calculate category distribution
  const categoriesRaw = await prisma.wardrobeItem.groupBy({
    by: ["category"],
    where: { userId },
    _count: {
      id: true,
    },
  });

  const categoryDistribution = categoriesRaw.map((group) => ({
    category: group.category.charAt(0) + group.category.slice(1).toLowerCase(),
    count: group._count.id,
  }));

  // 7. Calculate color distribution
  const colorsRaw = await prisma.wardrobeItem.groupBy({
    by: ["color"],
    where: { userId },
    _count: {
      id: true,
    },
  });

  const colorDistribution = colorsRaw.map((group) => ({
    color: group.color,
    count: group._count.id,
  }));

  // 8. Calculate weekly wear rate
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const itemsWornThisWeekCount = await prisma.wardrobeItem.count({
    where: {
      userId,
      lastWornAt: {
        gte: sevenDaysAgo,
      },
    },
  });

  const itemsWornThisWeek = totalItems > 0
    ? Math.round((itemsWornThisWeekCount / totalItems) * 100)
    : 0;

  // 9. Format Stats
  const stats: DashboardStats = {
    totalItems,
    totalOutfits,
    favoriteCount,
    itemsWornThisWeek,
    mostWornItems,
    recentOutfits,
    colorDistribution,
    categoryDistribution,
  };

  // 10. Format Style DNA
  const styleDna: StyleDNA | null = profile?.styleDna
    ? JSON.parse(profile.styleDna)
    : null;

  return (
    <Shell title="Closet Dashboard" description="Overview of your digitized wardrobe and style DNA.">
      <DashboardClient
        stats={stats}
        styleDna={styleDna}
        userName={user?.name || "Stylist"}
      />
    </Shell>
  );
}
export const dynamic = "force-dynamic";
export const revalidate = 0;
