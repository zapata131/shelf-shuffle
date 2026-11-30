import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { createMeasurer, type Measurer } from "./text-measure";

let measurer: Measurer;

beforeAll(async () => {
  const bytes = readFileSync(path.join(process.cwd(), "public/fonts/Montserrat-Regular.ttf"));
  measurer = await createMeasurer(new Uint8Array(bytes));
});

describe("measurer", () => {
  it("measures longer text as wider", () => {
    const short = measurer.measure("Catan", 10);
    const long = measurer.measure("Catan: Cities & Knights", 10);
    expect(short).toBeGreaterThan(0);
    expect(long).toBeGreaterThan(short);
    expect(measurer.measure("Catan", 20)).toBeCloseTo(short * 2, 6);
  });

  it("keeps accented Latin text", () => {
    expect(measurer.printable("Señor Ōkami")).toEqual({ text: "Señor Ōkami", removed: 0 });
  });

  it("removes characters the font lacks", () => {
    expect(measurer.printable("麻将 Mahjong")).toEqual({ text: "Mahjong", removed: 2 });
  });
});
