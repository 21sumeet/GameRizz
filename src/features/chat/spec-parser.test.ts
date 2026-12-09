import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/data/games.repository", () => ({
  getGamesRepository: () => ({
    findFirstInText: vi.fn().mockResolvedValue(null),
  }),
}));

import { parseQuery } from "./spec-parser";

describe("parseQuery RAM vs storage", () => {
  it("does not read an SSD size as RAM", async () => {
    const { specs } = await parseQuery("i5 12400, 500GB SSD");
    expect(specs.storageGB).toBe(500);
    expect(specs.ramGB).toBeUndefined();
  });

  it("reads 'free space' as storage, not RAM", async () => {
    const { specs } = await parseQuery("is 100GB of free space enough for Elden Ring?");
    expect(specs.storageGB).toBe(100);
    expect(specs.ramGB).toBeUndefined();
  });

  it("keeps both apart when the user gives both", async () => {
    const { specs } = await parseQuery("RTX 3060, i5 12400, 16GB RAM, 1TB NVMe");
    expect(specs.ramGB).toBe(16);
    expect(specs.storageGB).toBe(1024);
  });

  it("still treats a lone GB figure as RAM", async () => {
    const { specs } = await parseQuery("will Elden Ring run with 16GB?");
    expect(specs.ramGB).toBe(16);
    expect(specs.storageGB).toBeUndefined();
  });
});