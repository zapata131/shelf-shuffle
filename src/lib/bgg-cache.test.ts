import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RawBGGItem } from "./normalizer";

// In-memory stand-in for Next.js data cache, keyed by unstable_cache's keyParts.
const mockCache = new Map<string, unknown>();

vi.mock("next/cache", () => ({
  unstable_cache: (load: () => Promise<unknown>, keyParts: string[]) => async () => {
    const key = keyParts.join(":");
    if (mockCache.has(key)) return mockCache.get(key);
    const value = await load();
    mockCache.set(key, value);
    return value;
  },
}));

const getBGGGameDetailsMock = vi.fn<(ids: string | string[]) => Promise<RawBGGItem[]>>();
vi.mock("./bgg", () => ({
  getBGGGameDetails: (ids: string | string[]) => getBGGGameDetailsMock(ids),
}));

import { cachePeriod, GAME_TTL_MS, getGames, MAX_IDS, parseGameIds } from "./bgg-cache";

const rawItem = (id: string): RawBGGItem => ({
  "@_id": id,
  name: { "@_type": "primary", "@_value": `Game ${id}` },
});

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

describe("getGames", () => {
  beforeEach(() => {
    mockCache.clear();
    getBGGGameDetailsMock.mockReset();
  });

  it("combines cached hits and freshly fetched misses in the requested order", async () => {
    getBGGGameDetailsMock.mockResolvedValueOnce([rawItem("20"), rawItem("10")]);
    await getGames(["10", "20"]);
    getBGGGameDetailsMock.mockClear();

    getBGGGameDetailsMock.mockResolvedValueOnce([rawItem("30")]);
    const games = await getGames(["30", "10", "20"]);

    expect(getBGGGameDetailsMock).toHaveBeenCalledTimes(1);
    expect(getBGGGameDetailsMock).toHaveBeenCalledWith(["30"]);
    expect(games.map((g) => g.id)).toEqual(["30", "10", "20"]);
  });

  it("batches missing ids in chunks of 20 and omits ids BGG does not return", async () => {
    // Seed 2 games in cache first.
    getBGGGameDetailsMock.mockResolvedValueOnce([rawItem("1"), rawItem("2")]);
    await getGames(["1", "2"]);
    getBGGGameDetailsMock.mockClear();

    // Request 47 total ids: 2 cached ("1", "2") + 45 missing ("3".."47").
    const allIds = Array.from({ length: 47 }, (_, i) => String(i + 1));
    const missingFromBgg = new Set(["15", "40"]);

    getBGGGameDetailsMock.mockImplementation(async (ids) => {
      const list = Array.isArray(ids) ? ids : [ids];
      return list.filter((id) => !missingFromBgg.has(id)).map(rawItem);
    });

    const games = await getGames(allIds);

    expect(getBGGGameDetailsMock).toHaveBeenCalledTimes(3);
    expect(getBGGGameDetailsMock.mock.calls.map(([batch]) => batch.length)).toEqual([20, 20, 5]);
    expect(games.map((g) => g.id)).toEqual(allIds.filter((id) => !missingFromBgg.has(id)));
  });
});
