import { auth, currentUser } from "@clerk/nextjs/server";

import { getUsersRepository } from "@/lib/data/users.repository";

/** Persists the signed-in Clerk user. POST = "save/sync the current user". */
export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Not signed in." }, { status: 401 });
  }

  const clerkUser = await currentUser();
  const name =
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") ||
    null;
  const email = clerkUser?.primaryEmailAddress?.emailAddress ?? null;

  try {
    const user = await getUsersRepository().upsertFromClerk({
      id: userId,
      name,
      email,
    });
    return Response.json({ user });
  } catch (error) {
    console.error("[api/users]", error);
    return Response.json({ error: "Could not save the user." }, { status: 502 });
  }
}