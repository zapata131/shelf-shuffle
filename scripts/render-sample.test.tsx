// Renders the fixture deck to PNG pages for a visual check. Not a test.
//   SAMPLE_OUT=sample-out npx vitest run
import { mkdirSync, writeFileSync } from "node:fs";
import * as mupdf from "mupdf";
import { it } from "vitest";
import { ALL_ON, renderDeck } from "@/lib/print/test-helpers";
import type { BackStyle, PaperId } from "@/lib/print/types";

const OUT = process.env.SAMPLE_OUT || "sample-out";

it("renders sample pages", async () => {
  mkdirSync(OUT, { recursive: true });
  const runs: { name: string; paper: PaperId; backStyle: BackStyle; settings?: typeof ALL_ON }[] = [
    { name: "letter-color", paper: "letter", backStyle: "color" },
    { name: "a4-line", paper: "a4", backStyle: "line" },
    { name: "letter-no-description", paper: "letter", backStyle: "none", settings: { ...ALL_ON, showDescription: false, showArtist: false } },
  ];
  for (const run of runs) {
    const { pdf } = await renderDeck(run);
    writeFileSync(`${OUT}/${run.name}.pdf`, pdf);
    const doc = mupdf.Document.openDocument(pdf, "application/pdf");
    for (let p = 0; p < Math.min(doc.countPages(), 2); p++) {
      const scale = 110 / 72;
      const pixmap = doc.loadPage(p).toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false, true);
      writeFileSync(`${OUT}/${run.name}-p${p + 1}.png`, pixmap.asPNG());
    }
  }
});
