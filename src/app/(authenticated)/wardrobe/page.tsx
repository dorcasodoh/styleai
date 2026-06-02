import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { Shell } from "@/components/layout/shell";
import { WardrobeClient } from "@/components/wardrobe/wardrobe-client";
import { Category } from "@/types";

export default async function WardrobePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const rawItems = await prisma.wardrobeItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const items = rawItems.map((item) => ({
    ...item,
    category: item.category as Category,
  }));

  return (
    <Shell title="Digital Wardrobe" description="Manage and digitize your fashion wardrobe.">
      <WardrobeClient initialItems={items} />
    </Shell>
  );
}
export const dynamic = "force-dynamic";
export const revalidate = 0;
