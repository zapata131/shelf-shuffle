import { describe, expect, it } from "vitest";
import { BACK_JACKS, JACK_PATH, LINE_JACKS, LINE_JACK_PATHS } from "./back-pattern";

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
      expect(jack.variant).toBeLessThan(LINE_JACK_PATHS.length);
    }
  });

  it("has outlines that are bent versions of the jack", () => {
    for (const path of LINE_JACK_PATHS) {
      expect(path).not.toBe(JACK_PATH);
      expect(path.replace(/[\d.\- ]/g, "")).toBe(JACK_PATH.replace(/[\d.\- ]/g, ""));
    }
  });
});
