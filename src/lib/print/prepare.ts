import type { NormalizedGame } from "@/lib/normalizer";
import { fitCredits } from "./credits";
import { fitDescription } from "./description";
import type { Measurer } from "./text-measure";
import type { PreparedCard } from "./types";

const MM_TO_PT = 72 / 25.4;

/** Text stays 3.5 mm inside the left and right cut lines of a 63.5 mm card. */
export const TEXT_INSET_MM = 3.5;
export const TEXT_WIDTH_MM = 63.5 - 2 * TEXT_INSET_MM;
export const DESCRIPTION_FONT_SIZE = 7.5;
export const DESCRIPTION_LINE_HEIGHT = 9.5;
export const DESCRIPTION_MAX_LINES = 5;
/** Fit to slightly less than the column, to cover differences from the PDF library's word wrap. */
const FIT_WIDTH_PT = TEXT_WIDTH_MM * MM_TO_PT * 0.97;

export const CREDIT_FONT_SIZE = 6.5;
export const CREDIT_LINE_HEIGHT = 8.5;
export const CREDIT_ICON_MM = 2.5;
export const CREDIT_ICON_GAP_MM = 1;
/** Space between the designer and the artist when they share a row. */
export const CREDIT_GAP_MM = 2;
const CREDIT_ICON_SPACE_MM = CREDIT_ICON_MM + CREDIT_ICON_GAP_MM;
const CREDIT_FULL_PT = (TEXT_WIDTH_MM - CREDIT_ICON_SPACE_MM) * MM_TO_PT * 0.97;
const CREDIT_HALF_PT = ((TEXT_WIDTH_MM - CREDIT_GAP_MM) / 2 - CREDIT_ICON_SPACE_MM) * MM_TO_PT * 0.97;

/** Turns a game into the strings a card shows: unprintable characters removed, description fitted. */
export function prepareCard(game: NormalizedGame, measurer: Measurer): PreparedCard {
  const clean = (value: unknown) => measurer.printable(typeof value === "string" ? value : "");
  const title = clean(game.title);
  const credits = fitCredits(clean(game.designer).text, clean(game.artist).text, {
    measure: measurer.measure,
    halfWidthPt: CREDIT_HALF_PT,
    fullWidthPt: CREDIT_FULL_PT,
    fontSizePt: CREDIT_FONT_SIZE,
  });
  return {
    id: String(game.id),
    title: title.text,
    description: fitDescription(clean(game.description).text, {
      measure: measurer.measure,
      widthPt: FIT_WIDTH_PT,
      fontSizePt: DESCRIPTION_FONT_SIZE,
      maxLines: DESCRIPTION_MAX_LINES,
    }),
    players: clean(game.players).text,
    time: clean(game.time).text,
    weight: typeof game.weight === "number" && Number.isFinite(game.weight) ? game.weight : 0,
    designer: credits.designer,
    artist: credits.artist,
    creditsStacked: credits.stacked,
    imageUrl: typeof game.image === "string" ? game.image : "",
    titleLostCharacters: title.removed > 0,
  };
}
