import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

// GET /api/wardrobe - List wardrobe items with filters
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const category = url.searchParams.get("category");
    const color = url.searchParams.get("color");
    const season = url.searchParams.get("season");
    const formality = url.searchParams.get("formality");
    const search = url.searchParams.get("search");
    const sort = url.searchParams.get("sort") || "createdAt";
    const order = url.searchParams.get("order") || "desc";
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "20");

    const where: Record<string, unknown> = {
      userId: session.user.id,
    };

    if (category) where.category = category;
    if (color) where.color = { contains: color };
    if (formality) where.formality = formality;
    if (season) where.season = { contains: season };
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { brand: { contains: search } },
        { notes: { contains: search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.wardrobeItem.findMany({
        where,
        orderBy: { [sort]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.wardrobeItem.count({ where }),
    ]);

    return NextResponse.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Wardrobe GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/wardrobe - Create a new wardrobe item
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    const item = await prisma.wardrobeItem.create({
      data: {
        userId: session.user.id,
        imageUrl: body.imageUrl || "/placeholder-clothing.jpg",
        name: body.name,
        category: body.category,
        color: body.color,
        material: body.material || null,
        pattern: body.pattern || null,
        style: body.style || null,
        season: body.season ? JSON.stringify(body.season) : null,
        formality: body.formality || "CASUAL",
        brand: body.brand || null,
        notes: body.notes || null,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("Wardrobe POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
