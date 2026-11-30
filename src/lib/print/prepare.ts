import type { NormalizedGame } from "@/lib/normalizer";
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

/** Turns a game into the strings a card shows: unprintable characters removed, description fitted. */
export function prepareCard(game: NormalizedGame, measurer: Measurer): PreparedCard {
  const clean = (value: unknown) => measurer.printable(typeof value === "string" ? value : "");
  const title = clean(game.title);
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
    designer: clean(game.designer).text,
    artist: clean(game.artist).text,
    imageUrl: typeof game.image === "string" ? game.image : "",
    titleLostCharacters: title.removed > 0,
  };
}
