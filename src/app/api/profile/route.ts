import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { generateStyleDNA } from "@/lib/ai";
import { Category } from "@/types";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [user, styleProfile] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          id: true,
          email: true,
          name: true,
          gender: true,
          preferredStyle: true,
          favoriteColors: true,
          clothingSizes: true,
          location: true,
          role: true,
        },
      }),
      prisma.styleProfile.findUnique({
        where: { userId: session.user.id },
      }),
    ]);

    return NextResponse.json({ user, styleProfile });
  } catch (error) {
    console.error("Profile GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await req.json();

    const { name, gender, preferredStyle, favoriteColors, clothingSizes, location } = body;

    // 1. Update the User profile
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        gender,
        preferredStyle,
        favoriteColors: favoriteColors ? JSON.stringify(favoriteColors) : undefined,
        clothingSizes: clothingSizes ? JSON.stringify(clothingSizes) : undefined,
        location,
      },
    });

    // 2. Query wardrobe items to compute stats and Style DNA
    const rawWardrobeItems = await prisma.wardrobeItem.findMany({
      where: { userId },
    });

    const wardrobeItems = rawWardrobeItems.map((item) => ({
      ...item,
      category: item.category as Category,
    }));

    // Find top colors
    const colorCounts: Record<string, number> = {};
    rawWardrobeItems.forEach((i) => {
      if (i.color) colorCounts[i.color] = (colorCounts[i.color] || 0) + 1;
    });
    const topColors = Object.entries(colorCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([color]) => color)
      .slice(0, 5);

    // Find top categories
    const catCounts: Record<string, number> = {};
    rawWardrobeItems.forEach((i) => {
      if (i.category) catCounts[i.category] = (catCounts[i.category] || 0) + 1;
    });
    const topCategories = Object.entries(catCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([cat]) => cat)
      .slice(0, 5);

    // 3. Fetch StyleProfile counts
    const currentProfile = await prisma.styleProfile.findUnique({
      where: { userId },
    });

    const acceptedCount = currentProfile?.acceptedCount || 0;
    const rejectedCount = currentProfile?.rejectedCount || 0;

    // 4. Generate AI Style DNA
    let aiDna = null;
    try {
      aiDna = await generateStyleDNA(wardrobeItems, acceptedCount, rejectedCount);
    } catch (e) {
      console.error("AI DNA generation error, using fallback:", e);
      aiDna = {
        primary: preferredStyle || "Minimalist",
        secondary: "Classic",
        palette: "Neutral Tones",
        traits: ["Clean Lines", "Versatile", "Understated Elegance", "Quality over Quantity"],
      };
    }

    // 5. Save StyleProfile
    const updatedProfile = await prisma.styleProfile.upsert({
      where: { userId },
      create: {
        userId,
        topColors: JSON.stringify(topColors),
        topCategories: JSON.stringify(topCategories),
        styleDna: JSON.stringify(aiDna),
      },
      update: {
        topColors: JSON.stringify(topColors),
        topCategories: JSON.stringify(topCategories),
        styleDna: JSON.stringify(aiDna),
      },
    });

    return NextResponse.json({ user: updatedUser, styleProfile: updatedProfile });
  } catch (error) {
    console.error("Profile PATCH error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
