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
  history: z.array(chatHistoryTurnSchema).optional(),
});

export type ChatRole = z.infer<typeof chatRoleSchema>;
export type ChatHistory = z.infer<typeof chatHistoryTurnSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;

/** Policy, not validity: keep the newest turns and cap each one. */
export function parseHistory(history: ChatRequest["history"]): ChatHistory[] {
  return (history ?? [])
    .slice(-CHAT_HISTORY_LIMIT)
    .map((turn) => ({ role: turn.role, content: turn.content.slice(0, MAX_INPUT_CHARS) }));
}