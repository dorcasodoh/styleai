import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { outfitId, action } = await req.json();

    if (!outfitId || !action) {
      return NextResponse.json(
        { error: "Outfit ID and action are required" },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    if (action === "favorite") {
      const fav = await prisma.favorite.upsert({
        where: {
          userId_outfitId: { userId, outfitId },
        },
        create: {
          userId,
          outfitId,
        },
        update: {},
      });
      return NextResponse.json({ success: true, favorite: fav });
    }

    if (action === "unfavorite") {
      await prisma.favorite.deleteMany({
        where: { userId, outfitId },
      });
      return NextResponse.json({ success: true, message: "Removed from favorites" });
    }

    if (action === "wear") {
      // 1. Log wear event on Favorite
      const fav = await prisma.favorite.upsert({
        where: {
          userId_outfitId: { userId, outfitId },
        },
        create: {
          userId,
          outfitId,
          wornCount: 1,
          lastWornAt: new Date(),
        },
        update: {
          wornCount: { increment: 1 },
          lastWornAt: new Date(),
        },
      });

      // 2. Fetch the items in the outfit to update their wear count and last worn date
      const outfitItems = await prisma.outfitItem.findMany({
        where: { outfitId },
        select: { wardrobeItemId: true },
      });

      const itemIds = outfitItems.map((oi) => oi.wardrobeItemId);

      if (itemIds.length > 0) {
        await prisma.wardrobeItem.updateMany({
          where: { id: { in: itemIds } },
          data: {
            wearCount: { increment: 1 },
            lastWornAt: new Date(),
          },
        });
      }

      // 3. Update StyleProfile accepted count
      await prisma.styleProfile.upsert({
        where: { userId },
        create: {
          userId,
          acceptedCount: 1,
        },
        update: {
          acceptedCount: { increment: 1 },
        },
      });

      return NextResponse.json({ success: true, favorite: fav });
    }

    if (action === "reject") {
      // User rejected this recommendation, increment rejectedCount on StyleProfile
      await prisma.styleProfile.upsert({
        where: { userId },
        create: {
          userId,
          rejectedCount: 1,
        },
        update: {
          rejectedCount: { increment: 1 },
        },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Favorite API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
