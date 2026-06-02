"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Send,
  Loader2,
  Sparkles,
  ArrowRight,
  User,
  Bot,
  RefreshCw,
  HelpCircle,
} from "lucide-react";
import { Shell } from "@/components/layout/shell";
import { ChatMessageType } from "@/types";

const SUGGESTIONS = [
  "What should I wear today?",
  "Create a smart casual outfit.",
  "What matches my black blazer?",
  "I have a date night next week.",
];

export default function ChatPage() {
  const { status } = useSession();
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Fetch Message History on Mount
  useEffect(() => {
    if (status === "authenticated") {
      fetchHistory();
    }
  }, [status]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/chat");
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    setInput("");
    setSending(true);

    // Append user message locally
    const tempUserMsg: ChatMessageType = {
      id: `temp-u-${Date.now()}`,
      userId: "temp",
      role: "user",
      content: text,
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Message delivery failed");

      // Append assistant response
      const tempReplyMsg: ChatMessageType = {
        id: `temp-a-${Date.now()}`,
        userId: "temp",
        role: "assistant",
        content: data.reply,
        createdAt: new Date(),
      };
      setMessages((prev) => [...prev, tempReplyMsg]);
    } catch (err) {
      console.error(err);
      alert("Failed to deliver message. Make sure API key is configured.");
    } finally {
      setSending(false);
    }
  };

  if (status === "loading" || loadingHistory) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[hsl(var(--background))]">
        <Loader2 className="w-10 h-10 animate-spin text-[hsl(var(--gold))]" />
        <p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">Initiating AI Stylist...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <Shell title="AI Style Coach" description="Get instant wardrobe analysis, style ideas, and coordination advice.">
      <div className="flex flex-col h-[calc(100vh-12rem)] max-w-4xl mx-auto bg-[hsl(var(--card))] border border-[hsl(var(--border)/0.5)] rounded-2xl overflow-hidden shadow-sm">
        {/* Chat Scrolling Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-6">
              <div className="w-16 h-16 rounded-full bg-[hsl(var(--gold)/0.1)] flex items-center justify-center text-[hsl(var(--gold))]">
                <Bot className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-['Outfit']">StyleAI Assistant</h3>
                <p className="text-xs text-[hsl(var(--muted-foreground))] max-w-xs mx-auto mt-1">
                  Ask me anything about matching clothes in your wardrobe, styling, or creating looks!
                </p>
              </div>

              {/* Quick Tags */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-lg w-full">
                {SUGGESTIONS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleSend(tag)}
                    className="p-3 border border-[hsl(var(--border)/0.5)] hover:border-[hsl(var(--border))] rounded-xl text-left text-xs font-semibold text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted)/0.25)] transition-all flex items-center justify-between"
                  >
                    <span>{tag}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((m) => {
                const isAssistant = m.role === "assistant";
                return (
                  <div
                    key={m.id}
                    className={`flex items-start gap-4 ${isAssistant ? "" : "flex-row-reverse"}`}
                  >
                    {/* Icon */}
                    <div
                      className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center font-bold text-xs ${
                        isAssistant
                          ? "gradient-gold text-white"
                          : "bg-[hsl(var(--foreground))] text-[hsl(var(--background))]"
                      }`}
                    >
                      {isAssistant ? <Bot className="w-5 h-5" /> : <User className="w-4 h-4" />}
                    </div>

                    {/* Chat Bubble */}
                    <div className="space-y-1 max-w-[75%]">
                      <div
                        className={`p-4 rounded-2xl text-xs leading-relaxed ${
                          isAssistant
                            ? "bg-[hsl(var(--muted)/0.45)] border border-[hsl(var(--border)/0.3)] text-[hsl(var(--foreground))]"
                            : "bg-[hsl(var(--gold))] text-white font-medium"
                        }`}
                      >
                        {isAssistant ? (
                          <div className="prose dark:prose-invert prose-xs whitespace-pre-wrap">
                            {m.content}
                          </div>
                        ) : (
                          <p>{m.content}</p>
                        )}
                      </div>
                      <span className="block text-[8px] text-[hsl(var(--muted-foreground))] px-1">
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={scrollRef} />
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-[hsl(var(--border)/0.5)] bg-[hsl(var(--card))] shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-3"
          >
            <input
              type="text"
              placeholder="Ask StyleAI about matching pieces or event advice..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              className="flex-1 h-11 px-4 bg-[hsl(var(--muted)/0.3)] border border-[hsl(var(--border)/0.5)] rounded-xl text-sm focus:border-[hsl(var(--gold))] outline-none transition-all placeholder:text-[hsl(var(--muted-foreground))] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="w-11 h-11 rounded-xl gradient-gold text-white flex items-center justify-center shrink-0 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {sending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-4.5 h-4.5" />
              )}
            </button>
          </form>
        </div>
      </div>
    </Shell>
  );
}
