import { describe, expect, it, vi } from "vitest";

// The data cache only exists inside a running Next.js server.
vi.mock("next/cache", () => ({ unstable_cache: (load: () => unknown) => load }));

import { cachePeriod, GAME_TTL_MS, MAX_IDS, parseGameIds } from "./bgg-cache";

describe("parseGameIds", () => {
  it("keeps whole numbers once each, in order", () => {
    expect(parseGameIds("13, 822,13,abc,-4,1.5,,30549")).toEqual(["13", "822", "30549"]);
  });

  it("returns nothing for text that holds no id", () => {
    expect(parseGameIds("abc")).toEqual([]);
  });

  it("limits how many games one request may ask for", () => {
    const many = Array.from({ length: MAX_IDS + 20 }, (_, i) => i + 1).join(",");
    expect(parseGameIds(many)).toHaveLength(MAX_IDS);
  });
});

describe("cachePeriod", () => {
  const now = 1_800_000_000_000;

  it("moves to a new period exactly once per lifetime", () => {
    expect(cachePeriod("13", now + GAME_TTL_MS)).toBe(cachePeriod("13", now) + 1);
  });

  it("does not expire every game at the same moment", () => {
    const expiresWithin = (id: string, span: number) => cachePeriod(id, now + span) !== cachePeriod(id, now);
    const ids = Array.from({ length: 100 }, (_, i) => String(i * 10));
    const expiring = ids.filter((id) => expiresWithin(id, GAME_TTL_MS / 2)).length;
    expect(expiring).toBeGreaterThan(30);
    expect(expiring).toBeLessThan(70);
  });
});
