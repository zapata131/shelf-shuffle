import type { BackStyle, PaperId } from "./types";

/** The print settings that are saved in the browser. */

export const PAPER_KEY = "shelf_shuffle_paper";
export const BACK_STYLE_KEY = "shelf_shuffle_back_style";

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

export function readPaper(): PaperId {
  const saved = localStorage.getItem(PAPER_KEY);
  return PAPER_IDS.includes(saved as PaperId) ? (saved as PaperId) : defaultPaper(navigator.language);
}

export function readBackStyle(): BackStyle {
  const saved = localStorage.getItem(BACK_STYLE_KEY);
  return BACK_STYLES.includes(saved as BackStyle) ? (saved as BackStyle) : "color";
}
