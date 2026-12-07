import { z } from "zod";

import { chatComplete } from "@/lib/ai/client";
import type { GameRequirements } from "@/types/game";

/**
 * 1. work out which game a message is about, so we can search Steam
 * 2. turn Steam's messy requirement text into four clean values
 *
 * Both validate the reply before anyone trusts it. A bad reply means "we could
 * not read it", never a guessed number.
 */

const NAME_PROMPT = `You name the video game a message is about.
Reply with the game's official title only. No quotes, no punctuation, no explanation.
If the message does not name a specific game, reply exactly: NONE`;

const SPECS_PROMPT = `You convert PC system requirements into JSON.
Reply with JSON only. No explanation, no markdown, no code fences.
Shape:
{"minimum":{"cpu":"","gpu":"","ramGB":0,"storageGB":0},"recommended":{"cpu":"","gpu":"","ramGB":0,"storageGB":0}}
Set "recommended" to null when no recommended text is given.
ramGB and storageGB must be plain numbers of gigabytes: 16, not "16 GB".
If storage is given in MB, convert it to GB (512 MB is 0.5).
Leave CPU or GPU as "" when the text does not name one. Never guess a part.`;

/** A game title we can search Steam for. */
const gameNameSchema = z.string().trim().min(1).max(80);

/**
 * One CPU/GPU/RAM/Storage block.
 * cpu/gpu must be real text; ram/storage must be positive numbers.
 * Number() conversion is kept because models sometimes quote a number.
 */
const specBlockSchema = z.object({
  cpu: z.string().trim().min(1),
  gpu: z.string().trim().min(1),
  ramGB: z.coerce.number().positive(),
  storageGB: z.coerce.number().positive(),
});

/** The whole reply. A broken "recommended" block falls back to null, as before. */
const specsReplySchema = z.object({
  minimum: specBlockSchema,
  recommended: specBlockSchema.nullable().catch(null),
});

/** What the user is asking about, or null when no game is named. */
export async function extractGameName(message: string): Promise<string | null> {
  const raw = await chatComplete([
    { role: "system", content: NAME_PROMPT },
    { role: "user", content: message },
  ]);

  const cleaned = raw
    .replace(/[\r\n]+/g, " ")
    .replace(/^["'`]+|["'`.]+$/g, "")
    .trim();

  if (cleaned.toUpperCase() === "NONE") return null;

  const name = gameNameSchema.safeParse(cleaned);
  return name.success ? name.data : null;
}

/** Steam settings, cleaned up. Returns null when the text could not be read. */
export async function extractSpecs(
  minimumText: string,
  recommendedText: string | null,
): Promise<GameRequirements | null> {
  const raw = await chatComplete([
    { role: "system", content: SPECS_PROMPT },
    {
      role: "user",
      content: `MINIMUM:\n${minimumText}\n\nRECOMMENDED:\n${recommendedText ?? "NONE"}`,
    },
  ]);

  // The reply may arrive wrapped in prose or code fences — pull out the JSON.
  const parsed = readJsonObject(raw);
  if (!parsed) return null;

  const result = specsReplySchema.safeParse(parsed);
  if (!result.success) return null;

  return result.data;
}

/** Models like to wrap JSON in prose or fences. Find the object inside. */
function readJsonObject(raw: string): unknown {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return null;

  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
}