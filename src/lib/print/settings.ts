import type { BackStyle, CardSettings, PaperId } from "./types";

/** The print settings that are saved in the browser. */

export const PAPER_KEY = "shelf_shuffle_paper";
export const BACK_STYLE_KEY = "shelf_shuffle_back_style";
export const CARD_SETTINGS_KEY = "shelf_shuffle_card_settings";

export const DEFAULT_CARD_SETTINGS: CardSettings = {
  showTitle: true,
  showDesigner: true,
  showArtist: true,
  showWeight: true,
  showDescription: true,
};

export const PAPER_IDS: PaperId[] = ["letter", "a4"];
export const BACK_STYLES: BackStyle[] = ["color", "line", "none"];

// Countries where home printers are loaded with Letter paper. Everywhere else uses A4.
const LETTER_REGIONS = new Set(["US", "CA", "MX", "CO", "CL", "VE", "PH", "GT", "CR", "PA", "DO", "PR"]);

/** Guesses the paper from a language tag such as "es-MX". With no region, it is Letter. */
export function defaultPaper(language: string | undefined): PaperId {
  const region = (language ?? "").split("-").find((part, i) => i > 0 && /^[A-Za-z]{2}$/.test(part));
  if (!region) return "letter";
  return LETTER_REGIONS.has(region.toUpperCase()) ? "letter" : "a4";
}

export function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (e.g. private browsing or quota exceeded).
  }
}

export function readPaper(): PaperId {
  const saved = readStorage(PAPER_KEY);
  return PAPER_IDS.includes(saved as PaperId)
    ? (saved as PaperId)
    : defaultPaper(typeof navigator !== "undefined" ? navigator.language : undefined);
}

export function readBackStyle(): BackStyle {
  const saved = readStorage(BACK_STYLE_KEY);
  return BACK_STYLES.includes(saved as BackStyle) ? (saved as BackStyle) : "color";
}

/** Reads the saved switches. A switch that is missing or not a boolean is on. */
export function parseCardSettings(saved: string | null): CardSettings {
  let parsed: Record<string, unknown> = {};
  try {
    const value: unknown = saved ? JSON.parse(saved) : null;
    if (value && typeof value === "object") parsed = value as Record<string, unknown>;
  } catch {
    // Unreadable settings fall back to the defaults.
  }
  const settings = { ...DEFAULT_CARD_SETTINGS };
  for (const key of Object.keys(settings) as (keyof CardSettings)[]) {
    if (typeof parsed[key] === "boolean") settings[key] = parsed[key];
  }
  return settings;
}

export function readCardSettings(): CardSettings {
  return parseCardSettings(readStorage(CARD_SETTINGS_KEY));
}
