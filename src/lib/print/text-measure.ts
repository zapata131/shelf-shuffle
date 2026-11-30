import type { Measure } from "./description";

export interface Measurer {
  measure: Measure;
  /** Removes characters the font has no glyph for. The PDF library prints unrelated symbols for them. */
  printable(text: string): { text: string; removed: number };
}

interface FontLike {
  unitsPerEm: number;
  layout(text: string): { advanceWidth: number };
  hasGlyphForCodePoint(codePoint: number): boolean;
}

export function measurerFromFont(font: FontLike): Measurer {
  return {
    measure: (text, fontSizePt) => (font.layout(text).advanceWidth / font.unitsPerEm) * fontSizePt,
    printable(text) {
      let removed = 0;
      let out = "";
      for (const ch of text) {
        if (/\s/.test(ch)) {
          out += " ";
        } else if (font.hasGlyphForCodePoint(ch.codePointAt(0)!)) {
          out += ch;
        } else {
          removed++;
        }
      }
      return { text: out.replace(/ {2,}/g, " ").trim(), removed };
    },
  };
}

export async function createMeasurer(fontBytes: Uint8Array): Promise<Measurer> {
  const fontkit = await import("fontkit");
  // fontkit's types want a Node Buffer; in the browser it accepts a Uint8Array.
  const font = fontkit.create(fontBytes as unknown as Buffer) as unknown as FontLike;
  return measurerFromFont(font);
}

let cached: Promise<Measurer> | null = null;

/** Browser only. Fetches Montserrat Regular once. */
export function loadMeasurer(): Promise<Measurer> {
  if (!cached) {
    cached = fetch("/fonts/Montserrat-Regular.ttf")
      .then((res) => {
        if (!res.ok) throw new Error(`Font request failed: ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buffer) => createMeasurer(new Uint8Array(buffer)))
      .catch((error) => {
        cached = null;
        throw error;
      });
  }
  return cached;
}
