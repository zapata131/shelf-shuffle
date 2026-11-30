import { createElement, type ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";
import type { NormalizedGame } from "@/lib/normalizer";
import { artworkWidth, loadArtwork, releaseArtwork } from "./images";
import { prepareCard } from "./prepare";
import { loadMeasurer } from "./text-measure";
import type { BackStyle, CardSettings, PaperId } from "./types";

/** PDF generation. Browser only. Builds one file per call. */

/** Cards per file: 30 front sheets, about 35 MB. A larger deck is split into parts. */
export const PART_SIZE = 240;

export type ProgressPhase = "artwork" | "pdf";

export interface GenerateOptions {
  /** At most PART_SIZE games. */
  games: NormalizedGame[];
  paper: PaperId;
  backStyle: BackStyle;
  settings: CardSettings;
  onProgress?: (phase: ProgressPhase, done: number, total: number) => void;
}

export interface GenerateResult {
  blob: Blob;
  failedImages: number;
  titlesWithLostCharacters: number;
}

/** Rejects if the PDF cannot be built. A failed image does not reject; it is counted. */
export async function generateDeckPdf({ games, paper, backStyle, settings, onProgress }: GenerateOptions): Promise<GenerateResult> {
  // A failed BGG response can sit in the deck as an object with no id or title.
  const valid = games.filter((game) => game && game.id && typeof game.title === "string");
  const measurer = await loadMeasurer();
  const cards = valid.map((game) => prepareCard(game, measurer));

  const artwork = await loadArtwork(
    cards.map((card) => card.imageUrl),
    artworkWidth(settings),
    (done, total) => onProgress?.("artwork", done, total),
  );

  try {
    onProgress?.("pdf", 0, 1);
    const [{ pdf }, { DeckDocument }, { registerFonts }] = await Promise.all([
      import("@react-pdf/renderer"),
      import("@/components/pdf/deck-document"),
      import("./fonts"),
    ]);
    registerFonts();
    // Building blocks the main thread. Give the page one frame to show the new progress text first.
    await new Promise((resolve) => setTimeout(resolve, 50));
    // DeckDocument renders a <Document>, which is what pdf() needs; its own props differ.
    const document = createElement(DeckDocument, { cards, artwork, paper, settings, backStyle }) as unknown as ReactElement<DocumentProps>;
    const blob = await pdf(document).toBlob();
    onProgress?.("pdf", 1, 1);
    return {
      blob,
      failedImages: [...artwork.values()].filter((source) => source === null).length,
      titlesWithLostCharacters: cards.filter((card) => card.titleLostCharacters).length,
    };
  } finally {
    releaseArtwork(artwork);
  }
}

/** The consecutive parts of a deck, as [start, end) index pairs. */
export function deckParts(count: number): [number, number][] {
  const parts: [number, number][] = [];
  for (let start = 0; start < count; start += PART_SIZE) parts.push([start, Math.min(start + PART_SIZE, count)]);
  return parts;
}

export function deckFileName(username: string, part: number, partCount: number): string {
  const name = username.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "collection";
  return partCount > 1 ? `shelf-shuffler-${name}-part-${part}-of-${partCount}.pdf` : `shelf-shuffler-${name}.pdf`;
}

/** Hands a file to the browser's download manager. */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
