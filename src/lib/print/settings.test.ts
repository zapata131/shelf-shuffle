import { describe, expect, it } from "vitest";
import { deckFileName, deckParts, PART_SIZE } from "./generate";
import { defaultPaper } from "./settings";

describe("defaultPaper", () => {
  it("uses Letter where Letter is the home paper", () => {
    expect(defaultPaper("es-MX")).toBe("letter");
    expect(defaultPaper("en-US")).toBe("letter");
    expect(defaultPaper("fr-CA")).toBe("letter");
  });

  it("uses A4 elsewhere", () => {
    expect(defaultPaper("es-ES")).toBe("a4");
    expect(defaultPaper("en-GB")).toBe("a4");
    expect(defaultPaper("zh-Hans-CN")).toBe("a4");
  });

  it("uses Letter when the language has no region", () => {
    expect(defaultPaper("es")).toBe("letter");
    expect(defaultPaper("es-419")).toBe("letter");
    expect(defaultPaper(undefined)).toBe("letter");
  });
});

describe("deckParts", () => {
  it("keeps a small deck in one part", () => {
    expect(deckParts(0)).toEqual([]);
    expect(deckParts(11)).toEqual([[0, 11]]);
    expect(deckParts(PART_SIZE)).toEqual([[0, 240]]);
  });

  it("splits a large deck into parts of 240", () => {
    expect(deckParts(250)).toEqual([[0, 240], [240, 250]]);
    expect(deckParts(2191)).toHaveLength(10);
  });
});

describe("deckFileName", () => {
  it("names a single file after the username", () => {
    expect(deckFileName("Zefquaavius", 1, 1)).toBe("shelf-shuffler-zefquaavius.pdf");
  });

  it("replaces characters that are unsafe in a file name", () => {
    expect(deckFileName("José Luis/..", 1, 1)).toBe("shelf-shuffler-jos-luis.pdf");
    expect(deckFileName("", 1, 1)).toBe("shelf-shuffler-collection.pdf");
  });

  it("numbers the parts", () => {
    expect(deckFileName("meeple_fan", 2, 3)).toBe("shelf-shuffler-meeple_fan-part-2-of-3.pdf");
  });
});
