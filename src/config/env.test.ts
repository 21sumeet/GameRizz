import { describe, expect, it } from "vitest";

import { parseGroqConfig, parseGoogleEmbeddingConfig } from "./env";

const groq = { GROQ_API_KEY: "k", GROQ_MODEL: "m", GROQ_BASE_URL: "https://x.dev/v1" };

describe("parseGroqConfig", () => {
  it("maps env names to config fields", () => {
    expect(parseGroqConfig(groq)).toEqual({
      apiKey: "k",
      model: "m",
      baseUrl: "https://x.dev/v1",
    });
  });

  it("reports every missing var at once", () => {
    expect(() => parseGroqConfig({})).toThrow(/GROQ_API_KEY[\s\S]*GROQ_MODEL[\s\S]*GROQ_BASE_URL/);
  });

  it("rejects a base URL without a scheme", () => {
    expect(() => parseGroqConfig({ ...groq, GROQ_BASE_URL: "api.groq.com" })).toThrow(/GROQ_BASE_URL/);
  });
});

describe("parseGoogleEmbeddingConfig", () => {
  it("is independent of the Groq vars", () => {
    expect(() => parseGoogleEmbeddingConfig({})).toThrow(/GOOGLE_API_KEY/);
    expect(parseGroqConfig(groq)).toBeDefined();
  });
});