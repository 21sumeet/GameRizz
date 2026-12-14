import { auth } from "@clerk/nextjs/server";
import { recommendGames } from "@/features/recommender/service";
import { recommendRequestSchema } from "@/features/recommender/schemas";
import { validationError } from "@/lib/api/validation";
import type { RecommendResponse } from "@/features/recommender/types";
import { SIGN_IN_REQUIRED_MESSAGE } from "@/config/constants";

export async function POST(request: Request) {

  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: SIGN_IN_REQUIRED_MESSAGE }, { status: 401 });
  }
  const body = recommendRequestSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!body.success) return validationError(body.error);

  // Already trimmed and length-checked by the schema.
  const text = body.data.text;

  try {
    const recommendations = await recommendGames(text);
    // An empty list is valid — the UI shows an empty state.
    return Response.json({ recommendations } satisfies RecommendResponse);
  } catch (error) {
    console.error("[api/recommend]", error);
    return Response.json(
      { error: "The recommender is unavailable right now." },
      { status: 502 },
    );
  }
}