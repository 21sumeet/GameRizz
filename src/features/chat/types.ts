// export type ChatRole = "user" | "assistant";
import type { VerdictTone } from "@/features/checker/compare";
import type { ChatRole } from "./schemas";
export type { ChatRole, ChatHistory, ChatRequest } from "./schemas";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  tone?: VerdictTone;
}

// // A previous message in the conversation.
// export interface ChatHistory {
//   role: ChatRole;
//   content: string;
// }

// /** Wire format for POST /api/chat. */
// export interface ChatRequest {
//   message: string;
//   //use for history of users msg , kept option so API work without it too
//   history? : ChatHistory[];
// }

export interface ChatResponse {
  reply: string;
  tone?: VerdictTone;
}