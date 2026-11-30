import { describe, expect, it } from "vitest";
import { BLEED, CARD, GUTTER, PRINTABLE_MARGIN, chunk, layoutSheet } from "./geometry";
import type { PaperId } from "./types";

const PAPER_IDS: PaperId[] = ["letter", "a4"];
const EPS = 1e-9;

describe.each(PAPER_IDS)("layoutSheet(%s)", (paperId) => {
  const L = layoutSheet(paperId);

  it("has eight poker-size cards, centred, 3 mm apart", () => {
    expect(L.cards).toHaveLength(8);
    for (const c of L.cards) expect([c.w, c.h]).toEqual([CARD.w, CARD.h]);
    const left = L.cards[0].x;
    const right = L.paper.w - (L.cards[3].x + CARD.w);
    const top = L.cards[0].y;
    const bottom = L.paper.h - (L.cards[4].y + CARD.h);
    expect(left).toBeCloseTo(right, 9);
    expect(top).toBeCloseTo(bottom, 9);
    expect(L.cards[1].x - (L.cards[0].x + CARD.w)).toBeCloseTo(GUTTER, 9);
    expect(L.cards[4].y - (L.cards[0].y + CARD.h)).toBeCloseTo(GUTTER, 9);
  });

  it("has 44 cut marks, none inside a card, all on the paper", () => {
    expect(L.cutMarks).toHaveLength(44);
    for (const m of L.cutMarks) {
      for (const [x, y] of [[m.x1, m.y1], [m.x2, m.y2], [(m.x1 + m.x2) / 2, (m.y1 + m.y2) / 2]]) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(L.paper.w);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(L.paper.h);
        for (const c of L.cards) {
          const inside = x > c.x + EPS && x < c.x + c.w - EPS && y > c.y + EPS && y < c.y + c.h - EPS;
          expect(inside).toBe(false);
        }
      }
    }
  });

  it("keeps bleed, ruler, ticks and label inside the printable area", () => {
    const boxes = L.cards.map((c) => ({ x1: c.x - BLEED, y1: c.y - BLEED, x2: c.x + c.w + BLEED, y2: c.y + c.h + BLEED }));
    const r = L.ruler;
    boxes.push({ x1: r.x, y1: r.y - r.tickHeight, x2: r.x + r.length, y2: r.y });
    // The label is estimated as 40 mm wide and 2.5 mm tall above its baseline.
    boxes.push({ x1: r.labelX, y1: r.labelY - 2.5, x2: r.labelX + 40, y2: r.labelY });
    for (const b of boxes) {
      expect(b.x1).toBeGreaterThanOrEqual(PRINTABLE_MARGIN);
      expect(b.y1).toBeGreaterThanOrEqual(PRINTABLE_MARGIN);
      expect(b.x2).toBeLessThanOrEqual(L.paper.w - PRINTABLE_MARGIN);
      expect(b.y2).toBeLessThanOrEqual(L.paper.h - PRINTABLE_MARGIN);
    }
  });
});

describe("margins", () => {
  it("match the design document", () => {
    expect(layoutSheet("letter").cards[0].x).toBeCloseTo(8.2, 9);
    expect(layoutSheet("letter").cards[0].y).toBeCloseTo(17.55, 9);
    expect(layoutSheet("a4").cards[0].x).toBeCloseTo(17, 9);
    expect(layoutSheet("a4").cards[0].y).toBeCloseTo(14.6, 9);
  });
});

describe("chunk", () => {
  it("splits into groups", () => {
    expect(chunk([], 8)).toEqual([]);
    expect(chunk([1, 2, 3, 4, 5, 6, 7, 8], 8)).toHaveLength(1);
    const eleven = chunk(Array.from({ length: 11 }, (_, i) => i), 8);
    expect(eleven.map((g) => g.length)).toEqual([8, 3]);
  });
});
