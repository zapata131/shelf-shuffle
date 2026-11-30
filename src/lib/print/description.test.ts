import { describe, expect, it } from "vitest";
import { fitDescription, splitSentences, type FitOptions } from "./description";

// Every character is 1 pt wide, so a 20 pt line holds 20 characters.
const options = (maxLines: number, widthPt = 20): FitOptions => ({
  measure: (text) => text.length,
  widthPt,
  fontSizePt: 1,
  maxLines,
});

describe("fitDescription", () => {
  it("returns an empty string for empty text", () => {
    expect(fitDescription("   ", options(2))).toBe("");
  });

  it("keeps text that fits", () => {
    expect(fitDescription("Short one. Short two.", options(2))).toBe("Short one. Short two.");
  });

  it("drops sentences that do not fit", () => {
    expect(fitDescription("First sentence here. Second sentence is much longer than that.", options(1))).toBe("First sentence here.");
  });

  it("cuts a long first sentence at a word and adds an ellipsis", () => {
    const out = fitDescription("One two three four five six seven eight nine ten.", options(1));
    expect(out).toBe("One two three four…");
    expect(out.length).toBeLessThanOrEqual(20);
  });

  it("strips punctuation before the ellipsis", () => {
    expect(fitDescription("Build, trade, and settle the island of Catan together.", options(1))).toBe("Build, trade, and…");
  });

  it("gives a word wider than the line a line of its own", () => {
    expect(fitDescription("Supercalifragilisticexpialidocious", options(1))).toBe("Supercalifragilisticexpialidocious");
    expect(fitDescription("Supercalifragilisticexpialidocious is long.", options(1))).toBe("Supercalifragilisticexpialidocious…");
  });
});

describe("splitSentences", () => {
  it("splits on . ! and ?", () => {
    expect(splitSentences("Go! Are you sure? Yes.")).toEqual(["Go!", "Are you sure?", "Yes."]);
  });

  it("does not split after abbreviations or initials", () => {
    expect(splitSentences("Dr. Who visits the U.S. capital. Then he leaves.")).toEqual([
      "Dr. Who visits the U.S. capital.",
      "Then he leaves.",
    ]);
  });

  it("does not split on an ellipsis", () => {
    expect(splitSentences("Wait... there is more. Done.")).toEqual(["Wait... there is more.", "Done."]);
  });

  it("keeps a closing quote with its sentence", () => {
    expect(splitSentences('He said "stop." Then left.')).toEqual(['He said "stop."', "Then left."]);
  });

  it("treats text with no sentence end as one sentence", () => {
    expect(splitSentences("No ending here")).toEqual(["No ending here"]);
  });
});
