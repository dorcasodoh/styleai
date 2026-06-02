import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { Shell } from "@/components/layout/shell";
import { OutfitsClient } from "@/components/outfits/outfits-client";
import { Category } from "@/types";

export default async function OutfitsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;

  // 1. Fetch user data (location and style preference)
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { location: true, preferredStyle: true },
  });

  // 2. Fetch saved outfits
  const savedOutfitsRaw = await prisma.outfit.findMany({
    where: { userId },
    include: {
      items: {
        include: { wardrobeItem: true },
      },
      favorites: {
        where: { userId },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Convert schema types to matched client types
  const savedOutfits = savedOutfitsRaw.map((outfit) => ({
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

  return (
    <Shell title="AI Style Outfitter" description="Generate outfits or manage your saved lookbooks.">
      <OutfitsClient
        savedOutfits={savedOutfits}
        userLocation={user?.location || "New York"}
        userStyle={user?.preferredStyle || null}
      />
    </Shell>
  );
}
export const dynamic = "force-dynamic";
export const revalidate = 0;
