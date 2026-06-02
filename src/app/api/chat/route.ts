import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { chatWithAssistant } from "@/lib/ai";
import { Category } from "@/types";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const messages = await prisma.chatMessage.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "asc" },
      take: 50,
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Chat GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { messages, message } = await req.json();

    if (!message && (!messages || messages.length === 0)) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // 1. Fetch user's wardrobe for context
    const rawWardrobeItems = await prisma.wardrobeItem.findMany({
      where: { userId: session.user.id },
    });

    // Map DB model to WardrobeItemType
    const wardrobeItems = rawWardrobeItems.map((item) => ({
      ...item,
      category: item.category as Category,
    }));

    // 2. Map conversation messages
    const apiMessages = message
      ? [{ role: "user" as const, content: message }]
      : messages.map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }));

    const userMessageContent = message || messages[messages.length - 1].content;

    // 3. Save the new user message to DB if it's a single message POST
    if (message) {
      await prisma.chatMessage.create({
        data: {
          userId: session.user.id,
          role: "user",
          content: userMessageContent,
        },
      });
    }

    // 4. Get response from assistant
    const assistantReply = await chatWithAssistant(apiMessages, wardrobeItems);

    // 5. Save assistant message to DB
    await prisma.chatMessage.create({
      data: {
        userId: session.user.id,
        role: "assistant",
        content: assistantReply,
      },
    });

    return NextResponse.json({ reply: assistantReply });
  } catch (error) {
    console.error("Chat POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
