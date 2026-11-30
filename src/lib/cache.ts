import type { BGGCollectionItem } from "./bgg";
import { NormalizedGame } from "./normalizer";

// v2: descriptions are 300 characters, and missing values are empty instead of placeholders.
// v3: designer and artist hold every name, not only the first.
const CACHE_KEY = "shelf_shuffle_game_cache_v3";
const OLD_CACHE_KEYS = ["shelf_shuffle_game_cache", "shelf_shuffle_game_cache_v2"];
let oldKeysRemoved = false;

/**
 * Loads the game cache from localStorage.
 */
export function loadGameCache(): Record<string, NormalizedGame> {
  if (typeof window === "undefined") return {};
  try {
    if (!oldKeysRemoved) {
      oldKeysRemoved = true;
      for (const key of OLD_CACHE_KEYS) localStorage.removeItem(key);
    }
    const saved = localStorage.getItem(CACHE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch (e) {
    console.error("Failed to load game cache:", e);
    return {};
  }
}

/**
 * Saves a list of normalized games to the cache.
 */
export function saveToGameCache(games: NormalizedGame[]) {
  if (typeof window === "undefined") return;
  try {
    const currentCache = loadGameCache();
    const updatedCache = { ...currentCache };
    
    games.forEach((game) => {
      updatedCache[game.id] = game;
    });
    
    localStorage.setItem(CACHE_KEY, JSON.stringify(updatedCache));
  } catch (e) {
    console.error("Failed to save to game cache:", e);
  }
}

/**
 * Clears the entire game cache from localStorage.
 */
export function clearGameCache() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CACHE_KEY);
}

const COLLECTION_KEY = "shelf_shuffle_collection_v1";
const DECK_KEY = "shelf_shuffle_deck_v1";

function readJson<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : null;
  } catch {
    return null;
  }
}

/** Fails quietly when storage is full or blocked: the app then works without the cache. */
function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to save ${key}:`, e);
  }
}

/** The last collection loaded for this username, or null. One username is kept at a time. */
export function loadCollectionCache(username: string): BGGCollectionItem[] | null {
  const saved = readJson<{ username: string; items: BGGCollectionItem[] }>(COLLECTION_KEY);
  if (!saved || !Array.isArray(saved.items)) return null;
  return saved.username === username.toLowerCase() ? saved.items : null;
}

export function saveCollectionCache(username: string, items: BGGCollectionItem[]) {
  writeJson(COLLECTION_KEY, { username: username.toLowerCase(), items });
}

/** The saved deck, in order. Only ids are stored; a game that is no longer in the game cache is dropped. */
export function loadDeck(): NormalizedGame[] {
  const ids = readJson<string[]>(DECK_KEY);
  if (!Array.isArray(ids)) return [];
  const games = loadGameCache();
  return ids.map((id) => games[id]).filter(Boolean);
}

export function saveDeck(deck: NormalizedGame[]) {
  saveToGameCache(deck);
  writeJson(DECK_KEY, deck.map((game) => game.id));
}
