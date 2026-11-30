import { describe, expect, it } from "vitest";
import { format, translations } from "./i18n";

function keysOf(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) => keysOf(child, prefix ? `${prefix}.${key}` : key));
}

describe("translations", () => {
  // The translation object is typed as `any` where it is used, so the type
  // checker does not notice a key that exists in only one language.
  it("have the same keys in English and Spanish", () => {
    expect(keysOf(translations.es).sort()).toEqual(keysOf(translations.en).sort());
  });
});

describe("format", () => {
  it("fills placeholders", () => {
    expect(format("Part {i} · cards {from}–{to}", { i: 2, from: 241, to: 250 })).toBe("Part 2 · cards 241–250");
  });

  it("leaves unknown placeholders alone", () => {
    expect(format("{n} of {total}", { n: 1 })).toBe("1 of {total}");
  });
});
