import { deflateSync } from "node:zlib";
import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToBuffer } from "@react-pdf/renderer";
import { DeckDocument } from "@/components/pdf/deck-document";
import { FIXTURE_GAMES } from "@/lib/fixtures";
import { registerFonts } from "./fonts";
import { prepareCard } from "./prepare";
import { createMeasurer } from "./text-measure";
import type { ArtworkMap, BackStyle, CardSettings, PaperId, PreparedCard } from "./types";

/** Helpers shared by the Node tests that render real PDFs. */

export const ALL_ON: CardSettings = { showTitle: true, showDesigner: true, showArtist: true, showWeight: true, showDescription: true };

function crc32(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}

/** A solid-colour PNG as a data URI. */
export function solidPng(width: number, height: number, color: [number, number, number]): string {
  return pngFromPixels(width, height, () => color);
}

function pngFromPixels(width: number, height: number, colorAt: (x: number) => [number, number, number]): string {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width * 3)]);
  for (let x = 0; x < width; x++) row.set(colorAt(x), 1 + x * 3);
  const pixels = Buffer.concat(Array.from({ length: height }, () => row));
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
}

export const CYAN: [number, number, number] = [0, 255, 255];

/** A PNG with a red band on the left edge and a blue band on the right edge, green between. */
export function bandedPng(width: number, height: number): string {
  const band = Math.round(width / 10);
  return pngFromPixels(width, height, (x) => (x < band ? [255, 0, 0] : x >= width - band ? [0, 0, 255] : [0, 200, 0]));
}

let prepared: Promise<PreparedCard[]> | null = null;

/** The fixture games, prepared with the real font. */
export function fixtureCards(): Promise<PreparedCard[]> {
  if (!prepared) {
    const fontDir = path.join(process.cwd(), "public/fonts");
    registerFonts(fontDir);
    prepared = createMeasurer(new Uint8Array(readFileSync(path.join(fontDir, "Montserrat-Regular.ttf")))).then((measurer) =>
      FIXTURE_GAMES.map((game) => prepareCard(game, measurer)),
    );
  }
  return prepared;
}

export async function renderDeck(options: {
  paper: PaperId;
  backStyle?: BackStyle;
  settings?: CardSettings;
  debugBoxes?: boolean;
  cards?: PreparedCard[];
  artwork?: ArtworkMap;
}): Promise<{ pdf: Buffer; cards: PreparedCard[] }> {
  const cards = options.cards ?? (await fixtureCards());
  // By default the cover and its backdrop are the same solid colour, so the whole block is that colour.
  const cyan = solidPng(64, 64, CYAN);
  const artwork: ArtworkMap =
    options.artwork ?? new Map(cards.filter((c) => c.imageUrl).map((c) => [c.imageUrl, { image: cyan, backdrop: cyan }]));
  const pdf = await renderToBuffer(
    <DeckDocument
      cards={cards}
      artwork={artwork}
      paper={options.paper}
      settings={options.settings ?? ALL_ON}
      backStyle={options.backStyle ?? "color"}
      debugBoxes={options.debugBoxes}
    />,
  );
  return { pdf, cards };
}
