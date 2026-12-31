"use client";

import { useRef, useState } from "react";
import { Bot, Send, Loader2, Sparkles, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "assistant"; content: string };

const suggestions = [
  "Suggest a healthy weekly grocery list",
  "What can I cook with rice, eggs, and vegetables?",
  "Recommend alternatives for olive oil",
  "How much milk do I need for a family of 4?",
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your GreenBasket AI Grocery Assistant. I can help with grocery questions, product recommendations, meal-based suggestions, and weekly grocery lists. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const inFlightRef = useRef(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || inFlightRef.current) return;

    inFlightRef.current = true;
    const nextMessages: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await api.post<{ data?: { reply?: string; message?: string }; reply?: string; message?: string }>(
        "/ai/chat",
        { message: trimmed },
      );

      const anyRes = res as unknown as { data?: { reply?: string; message?: string }; reply?: string; message?: string };
      const reply =
        anyRes?.data?.reply ||
        anyRes?.data?.message ||
        anyRes?.reply ||
        anyRes?.message ||
        "I couldn't generate a response right now.";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (error) {
      const isRateLimited = error instanceof ApiError && error.status === 429;
      const retryAfterSeconds =
        error instanceof ApiError && typeof error.retryAfterSeconds === "number"
          ? error.retryAfterSeconds
          : undefined;

      const baseMessage = error instanceof Error ? error.message : "Failed to get AI response.";
      const message =
        isRateLimited && retryAfterSeconds && !/retry in about/i.test(baseMessage)
          ? `${baseMessage} Please retry in about ${retryAfterSeconds} seconds.`
          : baseMessage;

      toast.error(message);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: isRateLimited
            ? `Rate limit reached. ${message}`
            : "Sorry, I couldn't get an AI response right now. Please try again.",
        },
      ]);
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Customer</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal">AI Grocery Assistant</h1>
        <p className="mt-2 text-muted-foreground">Get smart grocery suggestions powered by your GreenBasket backend AI.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="rounded-3xl border border-border/70 bg-white shadow-sm overflow-hidden flex flex-col min-h-[620px]">
          <div className="border-b border-border/70 bg-[#f7faf6] px-5 py-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-white">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-charcoal">GreenBasket AI</p>
              <p className="text-xs text-muted-foreground">Grocery help • Recommendations • Meal ideas</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[linear-gradient(180deg,#fbfdf9_0%,#ffffff_100%)]">
            {messages.map((msg, idx) => (
              <div key={idx} className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}>
                {msg.role === "assistant" && (
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 whitespace-pre-wrap",
                    msg.role === "user"
                      ? "bg-primary text-white rounded-br-md"
                      : "bg-white border border-border/70 text-foreground rounded-bl-md shadow-sm",
                  )}
                >
                  {msg.content}
                </div>
                {msg.role === "user" && (
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="rounded-2xl rounded-bl-md border border-border/70 bg-white px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Thinking...
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-border/70 p-4 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="flex gap-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about groceries, recipes, or recommendations..."
                className="h-12 flex-1 rounded-2xl border border-input bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary"
              />
              <Button type="submit" size="lg" disabled={isLoading || !input.trim()} className="px-5">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-charcoal">Suggested questions</h2>
            <p className="mt-1 text-sm text-muted-foreground">Try one of these to get started.</p>
            <div className="mt-4 space-y-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => void sendMessage(s)}
                  disabled={isLoading}
                  className="w-full rounded-2xl border border-border bg-[#f8faf7] px-4 py-3 text-left text-sm text-foreground hover:border-primary/30 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-border/70 bg-[#f4f8f1] p-5">
            <p className="text-sm font-semibold text-charcoal">How it works</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This chat sends your message to the GreenBasket backend AI endpoint (<code className="text-xs">/api/v1/ai/chat</code>). The backend securely uses Gemini and returns recommendations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
