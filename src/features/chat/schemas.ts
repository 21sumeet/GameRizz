import { z } from "zod";
import { CHAT_HISTORY_LIMIT, MAX_INPUT_CHARS } from "@/config/constants";

export const chatRoleSchema = z.enum(["user", "assistant"]);

export const chatHistoryTurnSchema = z.object({
  role: chatRoleSchema,
  content: z.string(),
});

export const chatRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "message is required")
    .max(MAX_INPUT_CHARS, `message is too long (max ${MAX_INPUT_CHARS} characters)`),
  // Left unknown on purpose: a broken turn is dropped, not a 400.
  history: z.unknown().optional(),
});

export type ChatRole = z.infer<typeof chatRoleSchema>;
export type ChatHistory = z.infer<typeof chatHistoryTurnSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;

/** Drops invalid turns, keeps the newest CHAT_HISTORY_LIMIT, caps each one. */
export function parseHistory(history: unknown): ChatHistory[] {
  if (!Array.isArray(history)) return [];

  const valid: ChatHistory[] = [];
  for (const turn of history) {
    const parsed = chatHistoryTurnSchema.safeParse(turn);
    if (parsed.success) valid.push(parsed.data);
  }

  // Filter first, then slice — same order as the old readHistory().
  return valid
    .slice(-CHAT_HISTORY_LIMIT)
    .map((turn) => ({
      role: turn.role,
      content: turn.content.slice(0, MAX_INPUT_CHARS),
    }));
}