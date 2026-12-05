import type { Game } from "@/types/game";
export type { RecommendRequest } from "./schemas";

/** One recommended game plus the similarity score that ranked it. */
export interface Recommendation {
  game: Game;
  /** Cosine similarity to the query. For debugging/ranking only — do NOT show this to users. */
  score: number;
  /** One short line explaining the match. null when there is nothing honest to say. */
  why: string | null;
}

// /** Wire format for POST /api/recommend. */
// export interface RecommendRequest {
//   text: string;
// }

export interface RecommendResponse {
  recommendations: Recommendation[];
}