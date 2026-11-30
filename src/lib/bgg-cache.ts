import { unstable_cache } from "next/cache";
import { getBGGGameDetails } from "./bgg";
import { normalizeBGGGame, type NormalizedGame } from "./normalizer";

/**
 * Server-side cache of game details, shared by every visitor.
 *
 * Games are stored one by one in the Next.js data cache, so a game that one
 * person looked up is free for the next, whatever else is in their batch.
 * Only the games that are missing are asked from BGG, in one request per 20.
 *
 * Collections are not cached here: a refresh must show what BGG has now.
 */

/** How long a game is kept. Game details change rarely, but new games gain covers and credits. */
export const GAME_TTL_MS = 7 * 24 * 60 * 60 * 1000;
/** BGG accepts 20 ids per request. */
const BATCH_SIZE = 20;
/** The most games one request to this app may ask for. */
export const MAX_IDS = 100;

/**
 * The period a game's entry belongs to. A new period is a new cache key, which
 * is how an entry expires. Each game's periods start at a different moment, so
 * the whole cache never expires at once.
 */
export function cachePeriod(id: string, now: number): number {
  const offset = ((Number(id) % 1000) / 1000) * GAME_TTL_MS;
  return Math.floor((now + offset) / GAME_TTL_MS);
}

const keyOf = (id: string) => ["bgg-game-v1", id, String(cachePeriod(id, Date.now()))];

/**
 * One cache entry. With no game given, the loader refuses, so reading a missing
 * entry stores nothing. Reading and storing must share this one loader, because
 * the data cache includes the loader's source in its key.
 */
const entry = (id: string, game: NormalizedGame | null) =>
  unstable_cache(
    async (): Promise<NormalizedGame> => {
      if (!game) throw new Error("cache miss");
      return game;
    },
    keyOf(id),
    { revalidate: false },
  );

/** Reads one game from the cache without asking BGG. */
async function peek(id: string): Promise<NormalizedGame | null> {
  try {
    return await entry(id, null)();
  } catch {
    return null;
  }
}

/** Stores one game. A failure to store is not a failure to answer. */
async function store(game: NormalizedGame) {
  try {
    await entry(game.id, game)();
  } catch (e) {
    console.error(`Could not cache game ${game.id}:`, e);
  }
}

/** Keeps the ids that are whole numbers, once each, in the order given. */
export function parseGameIds(raw: string): string[] {
  const ids = raw.split(",").map((part) => part.trim()).filter((part) => /^\d{1,10}$/.test(part));
  return [...new Set(ids)].slice(0, MAX_IDS);
}

/** Game details in the order asked. A game BGG does not know is left out. */
export async function getGames(ids: string[]): Promise<NormalizedGame[]> {
  const found = new Map<string, NormalizedGame>();
  await Promise.all(
    ids.map(async (id) => {
      const game = await peek(id);
      if (game) found.set(id, game);
    }),
  );

  const missing = ids.filter((id) => !found.has(id));
  for (let i = 0; i < missing.length; i += BATCH_SIZE) {
    const items = await getBGGGameDetails(missing.slice(i, i + BATCH_SIZE));
    const games: NormalizedGame[] = items.map(normalizeBGGGame);
    for (const game of games) found.set(game.id, game);
    await Promise.all(games.map(store));
  }

  return ids.flatMap((id) => found.get(id) ?? []);
}
