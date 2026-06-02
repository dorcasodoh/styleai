import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

// GET /api/outfits - List saved outfits
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const outfits = await prisma.outfit.findMany({
      where: { userId: session.user.id },
      include: {
        items: {
          include: { wardrobeItem: true },
        },
        favorites: {
          where: { userId: session.user.id },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ outfits });
  } catch (error) {
    console.error("Outfits GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/outfits - Save a new outfit
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, occasion, description, reasoning, styleScore, weatherNote, itemIds } =
      await req.json();

    const outfit = await prisma.outfit.create({
      data: {
        userId: session.user.id,
        name,
        occasion,
        description,
        reasoning,
        styleScore,
        weatherNote,
        items: {
          create: itemIds.map((wardrobeItemId: string) => ({
            wardrobeItemId,
          })),
        },
      },
      include: {
        items: { include: { wardrobeItem: true } },
      },
    });

    return NextResponse.json(outfit, { status: 201 });
  } catch (error) {
    console.error("Outfit POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
