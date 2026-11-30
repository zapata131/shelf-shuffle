import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { BLEED, CARD, layoutSheet } from "./geometry";
import { TEXT_INSET_MM, DESCRIPTION_FONT_SIZE, DESCRIPTION_MAX_LINES } from "./prepare";
import { bandedPng, renderDeck, solidPng } from "./test-helpers";
import type { ArtworkMap, PaperId } from "./types";

/**
 * Measures the real PDF. Each page is rasterised with MuPDF and the pixels are
 * compared with the positions from `layoutSheet`.
 */

const PT_PER_MM = 72 / 25.4;

interface Raster { width: number; height: number; n: number; px: Uint8Array | Uint8ClampedArray; pxPerMm: number }

function rasterise(page: mupdf.Page, pxPerMm: number): Raster {
  const scale = pxPerMm / PT_PER_MM;
  const pixmap = page.toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false, true);
  return { width: pixmap.getWidth(), height: pixmap.getHeight(), n: pixmap.getNumberOfComponents(), px: pixmap.getPixels(), pxPerMm };
}

function colorAt(r: Raster, xMm: number, yMm: number): [number, number, number] {
  const i = (Math.round(yMm * r.pxPerMm) * r.width + Math.round(xMm * r.pxPerMm)) * r.n;
  return [r.px[i], r.px[i + 1], r.px[i + 2]];
}
const isCyan = ([r, g, b]: number[]) => r < 40 && g > 215 && b > 215;
const isWhite = ([r, g, b]: number[]) => r > 245 && g > 245 && b > 245;
/** Text is #1d1929 or #5b5470. The brand purple of an empty artwork block is lighter than both. */
const isDarkInk = ([r, g, b]: number[]) => r < 110 && g < 105 && b < 130;

/** Start and end, in millimetres, of every run of magenta along each axis. */
function magentaRuns(r: Raster): { x: [number, number][]; y: [number, number][] } {
  const cols = new Uint8Array(r.width);
  const rows = new Uint8Array(r.height);
  for (let y = 0; y < r.height; y++) {
    for (let x = 0; x < r.width; x++) {
      const i = (y * r.width + x) * r.n;
      if (r.px[i] > 235 && r.px[i + 1] < 20 && r.px[i + 2] > 235) {
        cols[x] = 1;
        rows[y] = 1;
      }
    }
  }
  const runs = (hits: Uint8Array) => {
    const out: [number, number][] = [];
    let start = -1;
    for (let i = 0; i <= hits.length; i++) {
      if (hits[i] && start < 0) start = i;
      if (!hits[i] && start >= 0) {
        out.push([start / r.pxPerMm, i / r.pxPerMm]);
        start = -1;
      }
    }
    return out;
  };
  return { x: runs(cols), y: runs(rows) };
}

const PAPERS: PaperId[] = ["letter", "a4"];

describe.each(PAPERS)("deck PDF on %s", (paper) => {
  const layout = layoutSheet(paper);
  const columns = [0, 1, 2, 3].map((c) => layout.cards[c].x);
  const rows = [0, 1].map((r) => layout.cards[r * 4].y);

  it("places every card within 0.1 mm, on fronts and backs", async () => {
    const { pdf } = await renderDeck({ paper, debugBoxes: true });
    const doc = mupdf.Document.openDocument(pdf, "application/pdf");
    // 11 cards: fronts 1-8, backs, fronts 9-11, backs.
    expect(doc.countPages()).toBe(4);
    const expected = [
      { cols: 4, rows: 2 }, // full front
      { cols: 4, rows: 2 }, // back
      { cols: 3, rows: 1 }, // partial front
      { cols: 4, rows: 2 }, // back is always full
    ];
    for (let p = 0; p < 4; p++) {
      const page = doc.loadPage(p);
      const [x0, y0, x1, y1] = page.getBounds();
      expect((x1 - x0) / PT_PER_MM).toBeCloseTo(layout.paper.w, 1);
      expect((y1 - y0) / PT_PER_MM).toBeCloseTo(layout.paper.h, 1);

      const runs = magentaRuns(rasterise(page, 20));
      expect(runs.x).toHaveLength(expected[p].cols);
      expect(runs.y).toHaveLength(expected[p].rows);
      runs.x.forEach(([start, end], i) => {
        expect(Math.abs(start - columns[i])).toBeLessThanOrEqual(0.1);
        expect(Math.abs(end - (columns[i] + CARD.w))).toBeLessThanOrEqual(0.1);
      });
      runs.y.forEach(([start, end], i) => {
        expect(Math.abs(start - rows[i])).toBeLessThanOrEqual(0.1);
        expect(Math.abs(end - (rows[i] + CARD.h))).toBeLessThanOrEqual(0.1);
      });
    }
  });

  it("runs artwork to the bleed edge and no further", async () => {
    const { pdf, cards } = await renderDeck({ paper, backStyle: "none" });
    const doc = mupdf.Document.openDocument(pdf, "application/pdf");
    expect(doc.countPages()).toBe(2);
    const raster = rasterise(doc.loadPage(0), 10);
    const sheet = cards.slice(0, 8);
    const hasArt = (i: number) => i >= 0 && i < sheet.length && sheet[i].imageUrl !== "";

    sheet.forEach((card, i) => {
      if (!hasArt(i)) return;
      const slot = layout.cards[i];
      const col = i % 4;
      // Sample 10 mm from the corner: away from cut lines, and inside the artwork block.
      const x = slot.x + 10;
      const y = slot.y + 10;

      // Top edge. Above row 2 is the white text panel of row 1.
      expect(isCyan(colorAt(raster, x, slot.y - BLEED + 0.2))).toBe(true);
      expect(isWhite(colorAt(raster, x, slot.y - BLEED - 0.2))).toBe(true);

      // Left edge.
      expect(isCyan(colorAt(raster, slot.x - BLEED + 0.2, y))).toBe(true);
      if (col === 0) expect(isWhite(colorAt(raster, slot.x - BLEED - 0.2, y))).toBe(true);

      // Right edge: white past the bleed at the grid edge, artwork across the gutter otherwise.
      const rightBleed = slot.x + CARD.w + BLEED;
      expect(isCyan(colorAt(raster, rightBleed - 0.2, y))).toBe(true);
      if (col === 3) {
        expect(isWhite(colorAt(raster, rightBleed + 0.2, y))).toBe(true);
      } else if (hasArt(i + 1)) {
        for (const dx of [0.3, 1.5, 2.7]) expect(isCyan(colorAt(raster, slot.x + CARD.w + dx, y))).toBe(true);
      }
    });
  });

  it("keeps text 3.5 mm inside the cut lines", async () => {
    const { pdf, cards } = await renderDeck({ paper, backStyle: "none" });
    const doc = mupdf.Document.openDocument(pdf, "application/pdf");
    for (let p = 0; p < doc.countPages(); p++) {
      const raster = rasterise(doc.loadPage(p), 10);
      const sheet = cards.slice(p * 8, p * 8 + 8);
      sheet.forEach((_, i) => {
        const slot = layout.cards[i];
        // Text and icons are the only dark ink on a card. None may sit in the 3.5 mm
        // border on the left, right and bottom. 0.1 mm is left for anti-aliasing.
        const border = TEXT_INSET_MM - 0.1;
        let inked = 0;
        for (let y = slot.y + 0.1; y < slot.y + CARD.h - 0.1; y += 0.1) {
          for (let x = slot.x + 0.1; x < slot.x + CARD.w - 0.1; x += 0.1) {
            const inBorder = x < slot.x + border || x > slot.x + CARD.w - border || y > slot.y + CARD.h - border;
            if (inBorder && isDarkInk(colorAt(raster, x, y))) inked++;
          }
        }
        expect(inked).toBe(0);
      });
    }
  });

  it("keeps descriptions within five lines and draws every card's text", async () => {
    const { pdf, cards } = await renderDeck({ paper, backStyle: "none" });
    const doc = mupdf.Document.openDocument(pdf, "application/pdf");
    for (let p = 0; p < doc.countPages(); p++) {
      const text = JSON.parse(doc.loadPage(p).toStructuredText("preserve-whitespace").asJSON());
      const lines: { bbox: { x: number; y: number; w: number; h: number }; font: { size: number } }[] =
        text.blocks.flatMap((block: { lines?: unknown[] }) => block.lines ?? []);
      const sheet = cards.slice(p * 8, p * 8 + 8);
      const all = new Array(sheet.length).fill(0);
      const description = new Array(sheet.length).fill(0);
      for (const line of lines) {
        const midX = (line.bbox.x + line.bbox.w / 2) / PT_PER_MM;
        const midY = (line.bbox.y + line.bbox.h / 2) / PT_PER_MM;
        const index = sheet.findIndex((_, i) => {
          const slot = layout.cards[i];
          return midX >= slot.x && midX <= slot.x + CARD.w && midY >= slot.y && midY <= slot.y + CARD.h;
        });
        if (index < 0) continue; // The ruler label is outside every card.
        all[index]++;
        // MuPDF reports whole font sizes, so 7.5 pt reads as 7, the same as the credits.
        // A description line starts at the text inset; a credit starts after its icon.
        const left = line.bbox.x / PT_PER_MM - layout.cards[index].x;
        if (line.font.size === Math.floor(DESCRIPTION_FONT_SIZE) && Math.abs(left - TEXT_INSET_MM) < 0.5) description[index]++;
      }
      sheet.forEach((card, i) => {
        expect(all[i]).toBeGreaterThanOrEqual(2);
        expect(description[i]).toBeLessThanOrEqual(DESCRIPTION_MAX_LINES);
        if (card.description) expect(description[i]).toBeGreaterThanOrEqual(1);
      });
    }
  });
});

describe("cover artwork", () => {
  // A banded image has red at its left edge and blue at its right edge. If the
  // cover were cropped to fill the block, one or both bands would be cut off.
  it.each([
    ["wide", 400, 100],
    ["tall", 100, 400],
    ["square", 200, 200],
  ])("shows a %s cover whole, inside the cut line", async (_shape, width, height) => {
    const layout = layoutSheet("letter");
    const slot = layout.cards[0];
    const { cards } = await renderDeck({ paper: "letter", backStyle: "none" });
    const card = cards[0];
    const artwork: ArtworkMap = new Map([[card.imageUrl, { image: bandedPng(width, height), backdrop: solidPng(8, 8, [255, 255, 255]) }]]);
    const { pdf } = await renderDeck({ paper: "letter", backStyle: "none", cards: [card], artwork });
    const raster = rasterise(mupdf.Document.openDocument(pdf, "application/pdf").loadPage(0), 10);

    let redLeft = Infinity, redRight = -Infinity, blueLeft = Infinity, blueRight = -Infinity, top = Infinity;
    for (let y = slot.y - BLEED; y < slot.y + CARD.h; y += 0.1) {
      for (let x = slot.x - BLEED; x < slot.x + CARD.w + BLEED; x += 0.1) {
        const [r, g, b] = colorAt(raster, x, y);
        if (r > 200 && g < 60 && b < 60) { redLeft = Math.min(redLeft, x); redRight = Math.max(redRight, x); top = Math.min(top, y); }
        if (b > 200 && g < 60 && r < 60) { blueLeft = Math.min(blueLeft, x); blueRight = Math.max(blueRight, x); }
      }
    }
    // Both bands are there, in order, and the same width: nothing was cropped.
    expect(redLeft).toBeLessThan(blueLeft);
    expect(Math.abs(redRight - redLeft - (blueRight - blueLeft))).toBeLessThan(0.4);
    // The cover keeps its shape.
    const coverWidth = blueRight - redLeft;
    expect(coverWidth / 10 / (redRight - redLeft)).toBeGreaterThan(0.85);
    expect(coverWidth / 10 / (redRight - redLeft)).toBeLessThan(1.15);
    // The cover sits 2 mm inside the cut line on the left, right and top.
    expect(redLeft).toBeGreaterThanOrEqual(slot.x + 2 - 0.2);
    expect(blueRight).toBeLessThanOrEqual(slot.x + CARD.w - 2 + 0.2);
    expect(top).toBeGreaterThanOrEqual(slot.y + 2 - 0.2);
  });
});

describe("back styles", () => {
  it("adds a back sheet per front sheet, or none", async () => {
    for (const [backStyle, pages] of [["color", 4], ["line", 4], ["none", 2]] as const) {
      const { pdf } = await renderDeck({ paper: "letter", backStyle });
      expect(mupdf.Document.openDocument(pdf, "application/pdf").countPages()).toBe(pages);
    }
  });

  it("prints the line-art back without colour", async () => {
    const { pdf } = await renderDeck({ paper: "letter", backStyle: "line" });
    const raster = rasterise(mupdf.Document.openDocument(pdf, "application/pdf").loadPage(1), 4);
    let ink = 0;
    for (let i = 0; i < raster.px.length; i += raster.n) {
      const [r, g, b] = [raster.px[i], raster.px[i + 1], raster.px[i + 2]];
      // Grey only: the three channels stay together.
      expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThan(12);
      if (r < 128) ink++;
    }
    expect(ink).toBeGreaterThan(500);
  });
});
