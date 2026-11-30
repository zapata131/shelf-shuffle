import type { Measure } from "./description";

/** Names in one credit are joined with this. The normalizer writes it and the card fits by it. */
export const NAME_SEPARATOR = ", ";

export interface CreditOptions {
  measure: Measure;
  /** Room for the text of one credit when designer and artist share a row. */
  halfWidthPt: number;
  /** Room for the text of one credit that has a row to itself. */
  fullWidthPt: number;
  fontSizePt: number;
}

export interface FittedCredits {
  designer: string;
  artist: string;
  /** True when designer and artist each take a full row, because one of them is too long for half a row. */
  stacked: boolean;
}

/**
 * Keeps as many names as fit in the width and counts the rest: "Ann Lee, Bo Diaz +2".
 * The first name always stays. If it alone is too wide, the card cuts it with an ellipsis.
 */
export function fitNames(names: string[], widthPt: number, measure: Measure, fontSizePt: number): string {
  for (let shown = names.length; shown > 1; shown--) {
    const hidden = names.length - shown;
    const text = names.slice(0, shown).join(NAME_SEPARATOR) + (hidden ? ` +${hidden}` : "");
    if (measure(text, fontSizePt) <= widthPt) return text;
  }
  if (names.length <= 1) return names[0] ?? "";
  return `${names[0]} +${names.length - 1}`;
}

/**
 * Decides how the designer and artist credits are laid out.
 * Both on one row when each fits in its half. Otherwise one full row each,
 * with the names that still do not fit counted as "+N".
 */
export function fitCredits(designer: string, artist: string, options: CreditOptions): FittedCredits {
  const { measure, halfWidthPt, fullWidthPt, fontSizePt } = options;
  const fits = (text: string, width: number) => measure(text, fontSizePt) <= width;
  const names = (text: string) => text.split(NAME_SEPARATOR).map((name) => name.trim()).filter(Boolean);
  const full = (text: string) => fitNames(names(text), fullWidthPt, measure, fontSizePt);

  // A single credit has the row to itself.
  if (!designer || !artist) return { designer: full(designer), artist: full(artist), stacked: false };
  if (fits(designer, halfWidthPt) && fits(artist, halfWidthPt)) return { designer, artist, stacked: false };
  return { designer: full(designer), artist: full(artist), stacked: true };
}
