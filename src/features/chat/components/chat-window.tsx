"use client";

import { useEffect, useRef, useState } from "react";
import { useAuthGuard } from "@/components/auth/use-auth-guard";
import { ChatBubble } from "./chat-bubble";
import { ChatInput } from "./chat-input";
import { getReply } from "../service";
import type { ChatMessage, ChatHistory } from "../types";

const GREETING: ChatMessage = {
  id: "greeting",
  role: "assistant",
  content:
    "yo 👋 I'm GameRizz. Tell me a game and your specs (CPU, GPU, RAM) and I'll tell you if your rig can run it — no cap.",
};

const SUGGESTIONS = [
  "Can I run Cyberpunk 2077? RTX 3050, i5 12400, 16GB RAM",
  "Will Hades II run on a GTX 1050 Ti?",
  "Is 8GB RAM enough for Elden Ring?",
];


//used to send prev msg to history
function toHistory(messages: ChatMessage[]): ChatHistory[] {
  return messages
    .filter((message) => message.id !== GREETING.id)
    .map((message) => ({ role: message.role, content: message.content }));
}

export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { requireAuth } = useAuthGuard();

  // Keep the newest message in view as the conversation grows.
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isThinking]);

  async function handleSend(text: string) {
    // Signed-out visitors get a toast instead of an answer. Stops here, so no
    // placeholder bubble is added and no request is sent.
    if (!requireAuth()) return;
    const history = toHistory(messages);
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content: text },
    ]);
    setIsThinking(true);

    try {
      const { reply, tone } = await getReply(text , history);
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", content: reply, tone },
      ]);
        } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "couldn't reach my brain rn 😵 try that again in a sec.",
        },
      ]);
    }
    finally {
      setIsThinking(false);
    }
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <div
        ref={scrollRef}
        className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1"
      >
        {messages.map((message) => (
          <ChatBubble key={message.id} message={message} />
        ))}
        {isThinking && (
          <div className="self-start rounded-theme border border-border bg-surface px-4 py-3 text-sm text-muted">
            typing…
          </div>
        )}
      </div>

      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => handleSend(suggestion)}
              className="rounded-full border border-border px-3 py-1.5 text-xs text-muted transition hover:border-primary hover:text-primary"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <ChatInput onSend={handleSend} disabled={isThinking} />
    </div>
  );
}
