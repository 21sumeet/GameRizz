import { z } from "zod";

/**
 * Server-only env access. Read lazily (on call, not at import) so `next build`
 * still succeeds on a machine without .env — the error surfaces at request time.
 */

export interface GroqConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
}
export interface GoogleEmbeddingConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
}

const groqSchema = z.object({
  GROQ_API_KEY: z.string().min(1),
  GROQ_MODEL: z.string().min(1),
  // .url() catches typos like "api.groq.com" that would otherwise 404 at fetch time.
  GROQ_BASE_URL: z.string().url(),
});


const googleEmbeddingSchema = z.object({
  GOOGLE_API_KEY: z.string().min(1),
  GOOGLE_EMBEDDING_MODEL: z.string().min(1),
  GOOGLE_EMBEDDING_BASE_URL: z.string().url(),
});

// Collects every bad var at once instead of failing on the first one.
function envError(label: string, error: z.ZodError): Error {
  const issues = error.issues
    .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
    .join("\n");
  return new Error(
    `Invalid ${label} env:\n${issues}\nCopy .env.example to .env and fill it in.`,
  );
}

// Pure: takes the source object, so it is testable without touching process.env.
export function parseGroqConfig(
  source: Record<string, string | undefined>,
): GroqConfig {
  const result = groqSchema.safeParse(source);
  if (!result.success) throw envError("Groq", result.error);

  const { GROQ_API_KEY, GROQ_MODEL, GROQ_BASE_URL } = result.data;
  return { apiKey: GROQ_API_KEY, model: GROQ_MODEL, baseUrl: GROQ_BASE_URL };
}

export function parseGoogleEmbeddingConfig(
  source: Record<string, string | undefined>,
): GoogleEmbeddingConfig {
  const result = googleEmbeddingSchema.safeParse(source);
  if (!result.success) throw envError("Google embedding", result.error);

  const { GOOGLE_API_KEY, GOOGLE_EMBEDDING_MODEL, GOOGLE_EMBEDDING_BASE_URL } =
    result.data;
  return {
    apiKey: GOOGLE_API_KEY,
    model: GOOGLE_EMBEDDING_MODEL,
    baseUrl: GOOGLE_EMBEDDING_BASE_URL,
  };
}


let groqCache: GroqConfig | null = null;
let googleCache: GoogleEmbeddingConfig | null = null;

export function groqConfig(): GroqConfig {
  return (groqCache ??= parseGroqConfig(process.env));
}

export function googleEmbeddingConfig(): GoogleEmbeddingConfig {
  return (googleCache ??= parseGoogleEmbeddingConfig(process.env));
}




// function requireEnv(name: string): string {
//   const value = process.env[name];
//   if (!value) {
//     throw new Error(`Missing env var ${name}. Copy .env.example to .env and fill it in.`);
//   }
//   return value;
// }

// export function groqConfig() {
//   return {
//     apiKey: requireEnv("GROQ_API_KEY"),
//     model: requireEnv("GROQ_MODEL"),
//     baseUrl: requireEnv("GROQ_BASE_URL"),
//   };
// }

// export function googleEmbeddingConfig(){
//   return{
//     apiKey: requireEnv("GOOGLE_API_KEY"),
//     model: requireEnv("GOOGLE_EMBEDDING_MODEL"),
//     baseUrl: requireEnv("GOOGLE_EMBEDDING_BASE_URL"),
//   }
// }