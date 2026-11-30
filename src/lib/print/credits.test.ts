import { describe, expect, it } from "vitest";
import { fitCredits, fitNames, type CreditOptions } from "./credits";

// Every character is 1 pt wide: half a row holds 12 characters, a full row 30.
const options: CreditOptions = { measure: (text) => text.length, halfWidthPt: 12, fullWidthPt: 30, fontSizePt: 1 };
const fit = (names: string[], width: number) => fitNames(names, width, options.measure, 1);

describe("fitNames", () => {
  it("keeps every name when they fit", () => {
    expect(fit(["Ann Lee", "Bo Diaz"], 30)).toBe("Ann Lee, Bo Diaz");
  });

  it("counts the names that do not fit", () => {
    expect(fit(["Ann Lee", "Bo Diaz", "Cy Ward", "Di Chen"], 22)).toBe("Ann Lee, Bo Diaz +2");
  });

  it("always keeps the first name", () => {
    expect(fit(["A Remarkably Long Name", "Bo Diaz"], 10)).toBe("A Remarkably Long Name +1");
    expect(fit(["A Remarkably Long Name"], 10)).toBe("A Remarkably Long Name");
  });

  it("returns an empty string for no names", () => {
    expect(fit([], 10)).toBe("");
  });
});

describe("fitCredits", () => {
  it("shares one row when both credits fit in their halves", () => {
    expect(fitCredits("Ann Lee", "Bo Diaz", options)).toEqual({ designer: "Ann Lee", artist: "Bo Diaz", stacked: false });
  });

  it("gives each credit a full row when one is too long for half a row", () => {
    expect(fitCredits("Ann Lee, Bo Diaz, Cy Ward", "Di Chen", options)).toEqual({
      designer: "Ann Lee, Bo Diaz, Cy Ward",
      artist: "Di Chen",
      stacked: true,
    });
  });

  it("counts the names that do not fit a full row", () => {
    expect(fitCredits("Ann Lee, Bo Diaz, Cy Ward, Di Chen, Ed Ruiz", "Flo", options).designer).toBe("Ann Lee, Bo Diaz, Cy Ward +2");
  });

  it("gives a single credit the full row without stacking", () => {
    expect(fitCredits("Ann Lee, Bo Diaz, Cy Ward", "", options)).toEqual({ designer: "Ann Lee, Bo Diaz, Cy Ward", artist: "", stacked: false });
  });
});
