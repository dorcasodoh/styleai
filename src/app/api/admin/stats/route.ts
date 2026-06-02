import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const session = await auth();
    const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";

    if (!session || !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [totalUsers, totalItems, totalOutfits, users] = await Promise.all([
      prisma.user.count(),
      prisma.wardrobeItem.count(),
      prisma.outfit.count(),
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              wardrobeItems: true,
              outfits: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalItems,
        totalOutfits,
        averageItemsPerUser: totalUsers > 0 ? (totalItems / totalUsers).toFixed(1) : 0,
      },
      users: users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        createdAt: u.createdAt,
        itemCount: u._count.wardrobeItems,
        outfitCount: u._count.outfits,
      })),
    });
  } catch (error) {
    console.error("Admin stats GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";

    if (!session || !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId, role } = await req.json();

    if (!userId || !role) {
      return NextResponse.json({ error: "User ID and role are required" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Admin PATCH user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
