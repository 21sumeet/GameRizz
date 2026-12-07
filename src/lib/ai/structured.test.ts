import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/ai/client", () => ({ chatComplete: vi.fn() }));

import { chatComplete } from "@/lib/ai/client";
import { extractSpecs } from "./structured";

const mockedChat = vi.mocked(chatComplete);

const GOOD = {
  minimum: { cpu: "Intel Core i5-8400", gpu: "GTX 1060", ramGB: 12, storageGB: 60 },
  recommended: { cpu: "Intel Core i7-8700K", gpu: "GTX 1070", ramGB: 16, storageGB: 60 },
};

beforeEach(() => {
  mockedChat.mockReset();
});

describe("extractSpecs", () => {
  it("reads JSON even when the model wraps it in prose", async () => {
    mockedChat.mockResolvedValue(`Here you go:\n\`\`\`json\n${JSON.stringify(GOOD)}\n\`\`\``);
    expect(await extractSpecs("min", "rec")).toEqual(GOOD);
  });

  it("returns null when the minimum block has no CPU", async () => {
    mockedChat.mockResolvedValue(
      JSON.stringify({ minimum: { cpu: "", gpu: "GTX 1060", ramGB: 12, storageGB: 60 }, recommended: null }),
    );
    expect(await extractSpecs("min", null)).toBeNull();
  });

  it("rejects '16 GB' but accepts the number 16", async () => {
    mockedChat.mockResolvedValue(
      JSON.stringify({ minimum: { ...GOOD.minimum, ramGB: "16 GB" }, recommended: null }),
    );
    expect(await extractSpecs("min", null)).toBeNull();

    mockedChat.mockResolvedValue(
      JSON.stringify({ minimum: { ...GOOD.minimum, ramGB: "16" }, recommended: null }),
    );
    expect(await extractSpecs("min", null)).toMatchObject({ minimum: { ramGB: 16 } });
  });

  it("keeps the minimum when only the recommended block is broken", async () => {
    mockedChat.mockResolvedValue(
      JSON.stringify({ minimum: GOOD.minimum, recommended: { cpu: "i7" } }),
    );
    expect(await extractSpecs("min", "rec")).toEqual({ minimum: GOOD.minimum, recommended: null });
  });

  it("returns null when there is no JSON at all", async () => {
    mockedChat.mockResolvedValue("Sorry, I could not read that.");
    expect(await extractSpecs("min", null)).toBeNull();
  });
});