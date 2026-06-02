import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { generateOutfits } from "@/lib/ai";
import { Category } from "@/types";

// POST /api/outfits/generate
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { occasion, weather, style } = await req.json();

    if (!occasion) {
      return NextResponse.json({ error: "Occasion is required" }, { status: 400 });
    }

    // Fetch user's wardrobe
    const rawWardrobeItems = await prisma.wardrobeItem.findMany({
      where: { userId: session.user.id },
    });

    if (rawWardrobeItems.length < 2) {
      return NextResponse.json(
        { error: "You need at least 2 wardrobe items to generate outfits" },
        { status: 400 }
      );
    }

    const wardrobeItems = rawWardrobeItems.map((item) => ({
      ...item,
      category: item.category as Category,
    }));

    const outfits = await generateOutfits(wardrobeItems, occasion, weather, style);

    // Save recommendation
    await prisma.recommendation.create({
      data: {
        userId: session.user.id,
        occasion,
        weather: weather ? JSON.stringify(weather) : null,
        outfits: JSON.stringify(outfits),
      },
    });

    // Enrich with actual wardrobe item data
    const enrichedOutfits = outfits.map((outfit) => ({
      ...outfit,
      itemDetails: outfit.items
        .map((itemId) => wardrobeItems.find((wi) => wi.id === itemId))
        .filter(Boolean),
    }));

    return NextResponse.json({ outfits: enrichedOutfits });
  } catch (error) {
    console.error("Outfit generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate outfits" },
      { status: 500 }
    );
  }
}
