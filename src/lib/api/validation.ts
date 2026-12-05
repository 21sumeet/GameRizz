
import { z } from "zod";

/** Turns a failed schema check into the same { error } shape the clients already read. */
export function validationError(error: z.ZodError): Response {
  const issue = error.issues[0];
  
  // A missing / non-JSON body has no field path — don't leak zod's wording to users.
  const message = issue && issue.path.length > 0 ? issue.message : "Invalid request body";

  // Keep the old 413 for "text too long" instead of flattening everything to 400.
  const status = error.issues.some((i) => i.code === "too_big") ? 413 : 400;
  return Response.json({ error: message }, { status });
}