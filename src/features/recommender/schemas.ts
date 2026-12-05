import { z } from "zod";
import { MAX_INPUT_CHARS } from "@/config/constants";

/** Wire format for POST /api/recommend. trim() so "   " fails min(1). */
export const recommendRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "text is required")
    .max(MAX_INPUT_CHARS, `text is too long (max ${MAX_INPUT_CHARS} characters)`),
});

export type RecommendRequest = z.infer<typeof recommendRequestSchema>;