import type { PaperId } from "./types";

/**
 * Sheet geometry. Pure: no React, no PDF library.
 * All values are millimetres. The origin is the top-left corner of the sheet.
 */

export interface Rect { x: number; y: number; w: number; h: number }
export interface Line { x1: number; y1: number; x2: number; y2: number }

export interface SheetLayout {
  paperId: PaperId;
  paper: { w: number; h: number };
  bleed: number;
  /** Eight cut rectangles, left to right then top to bottom. */
  cards: Rect[];
  /** 44 short lines on the cut lines, drawn only over waste. */
  cutMarks: Line[];
  ruler: {
    x: number; y: number; length: number;
    tickSpacing: number; tickHeight: number;
    /** Left end of the label's baseline. */
    labelX: number; labelY: number;
    label: string;
  };
  /** Colour field behind the backs: the grid plus a margin. */
  backField: Rect;
}

/** Poker size. */
export const CARD = { w: 63.5, h: 88.9 };
export const BLEED = 1.5;
/** Twice the bleed, so neighbouring bleeds meet in the middle and never overlap. */
export const GUTTER = 3;
/** Home printers are assumed to print everything this far from every edge. */
export const PRINTABLE_MARGIN = 6.35;
export const COLS = 4;
export const ROWS = 2;
export const CARDS_PER_SHEET = COLS * ROWS;

/** Landscape. */
export const PAPERS: Record<PaperId, { w: number; h: number; name: string }> = {
  letter: { w: 279.4, h: 215.9, name: "Letter" },
  a4: { w: 297, h: 210, name: "A4" },
};

const OUTER_MARK = 4.5;
const BACK_FIELD_MARGIN = 5;
const RULER_LENGTH = 100;
const RULER_BELOW_BLEED = 6.5;

export function layoutSheet(paperId: PaperId): SheetLayout {
  const paper = PAPERS[paperId];
  const gridW = COLS * CARD.w + (COLS - 1) * GUTTER;
  const gridH = ROWS * CARD.h + (ROWS - 1) * GUTTER;
  const x0 = (paper.w - gridW) / 2;
  const y0 = (paper.h - gridH) / 2;

  const colX = Array.from({ length: COLS }, (_, c) => x0 + c * (CARD.w + GUTTER));
  const rowY = Array.from({ length: ROWS }, (_, r) => y0 + r * (CARD.h + GUTTER));

  const cards: Rect[] = [];
  for (const y of rowY) for (const x of colX) cards.push({ x, y, w: CARD.w, h: CARD.h });

  const cutMarks: Line[] = [];
  // Vertical cut lines: above the grid, below it, and across each horizontal gutter.
  for (const x of colX.flatMap((cx) => [cx, cx + CARD.w])) {
    cutMarks.push({ x1: x, y1: y0 - OUTER_MARK, x2: x, y2: y0 });
    cutMarks.push({ x1: x, y1: y0 + gridH, x2: x, y2: y0 + gridH + OUTER_MARK });
    for (let r = 0; r < ROWS - 1; r++) {
      cutMarks.push({ x1: x, y1: rowY[r] + CARD.h, x2: x, y2: rowY[r + 1] });
    }
  }
  // Horizontal cut lines: left of the grid, right of it, and across each vertical gutter.
  for (const y of rowY.flatMap((ry) => [ry, ry + CARD.h])) {
    cutMarks.push({ x1: x0 - OUTER_MARK, y1: y, x2: x0, y2: y });
    cutMarks.push({ x1: x0 + gridW, y1: y, x2: x0 + gridW + OUTER_MARK, y2: y });
    for (let c = 0; c < COLS - 1; c++) {
      cutMarks.push({ x1: colX[c] + CARD.w, y1: y, x2: colX[c + 1], y2: y });
    }
  }

  const rulerX = (paper.w - RULER_LENGTH) / 2;
  const rulerY = y0 + gridH + BLEED + RULER_BELOW_BLEED;

  return {
    paperId,
    paper: { w: paper.w, h: paper.h },
    bleed: BLEED,
    cards,
    cutMarks,
    ruler: {
      x: rulerX, y: rulerY, length: RULER_LENGTH,
      tickSpacing: 10, tickHeight: 2,
      labelX: rulerX + RULER_LENGTH + 2, labelY: rulerY,
      label: `100 mm · ${paper.name} · 100%`,
    },
    backField: {
      x: x0 - BACK_FIELD_MARGIN, y: y0 - BACK_FIELD_MARGIN,
      w: gridW + 2 * BACK_FIELD_MARGIN, h: gridH + 2 * BACK_FIELD_MARGIN,
    },
  };
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
