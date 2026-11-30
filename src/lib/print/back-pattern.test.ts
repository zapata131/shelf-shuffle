import { describe, expect, it } from "vitest";
import { BACK_JACKS, JACK_PATH, LINE_DOTS, LINE_JACKS, LINE_JACK_PATHS } from "./back-pattern";

function twinOf<T extends { x: number; y: number; size: number; angle: number }>(jack: T, all: T[]): T | undefined {
  return all.find(
    (other) =>
      Math.abs(other.x + jack.x) < 0.011 &&
      Math.abs(other.y + jack.y) < 0.011 &&
      other.size === jack.size &&
      Math.abs((((other.angle - jack.angle - 180) % 360) + 540) % 360 - 180) < 0.2,
  );
}

describe("colour back", () => {
  it("has 142 jacks in four tiers", () => {
    expect(BACK_JACKS).toHaveLength(142);
    const count = (size: number) => BACK_JACKS.filter((j) => j.size === size).length;
    expect([count(19), count(11), count(6), count(3.4)]).toEqual([8, 28, 48, 58]);
  });

  it("is point-symmetric and uses opaque colours", () => {
    for (const jack of BACK_JACKS) {
      expect(twinOf(jack, BACK_JACKS)).toBeDefined();
      expect(jack.color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});

describe("line-art back", () => {
  it("is point-symmetric, with twins sharing a variant", () => {
    expect(LINE_JACKS.length).toBeGreaterThan(20);
    for (const jack of LINE_JACKS) {
      const twin = twinOf(jack, LINE_JACKS);
      expect(twin).toBeDefined();
      expect(twin!.variant).toBe(jack.variant);
      expect(twin!.filled).toBe(jack.filled);
      expect(jack.variant).toBeLessThan(LINE_JACK_PATHS.length);
    }
  });

  it("fills only the smallest jacks, to save ink", () => {
    const smallest = Math.min(...LINE_JACKS.map((jack) => jack.size));
    for (const jack of LINE_JACKS) expect(jack.filled).toBe(jack.size === smallest);
  });

  it("has balls and trail dots that are point-symmetric and clear of the jacks", () => {
    expect(LINE_DOTS.filter((dot) => !dot.filled).length).toBeGreaterThanOrEqual(4);
    for (const dot of LINE_DOTS) {
      const twin = LINE_DOTS.find((other) => Math.abs(other.x + dot.x) < 0.011 && Math.abs(other.y + dot.y) < 0.011);
      expect(twin).toMatchObject({ r: dot.r, filled: dot.filled });
      for (const jack of LINE_JACKS) expect(Math.hypot(jack.x - dot.x, jack.y - dot.y)).toBeGreaterThan(jack.size / 2);
    }
  });

  it("has outlines that are bent versions of the jack", () => {
    for (const path of LINE_JACK_PATHS) {
      expect(path).not.toBe(JACK_PATH);
      expect(path.replace(/[\d.\- ]/g, "")).toBe(JACK_PATH.replace(/[\d.\- ]/g, ""));
    }
  });
});
