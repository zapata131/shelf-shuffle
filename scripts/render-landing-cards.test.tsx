// Renders the card fronts shown on the landing page. Not a test.
// Needs the app running, because game data and covers come through its BGG routes:
//   npm run dev
//   SAMPLE_OUT=1 APP_URL=http://localhost:3000 npx vitest run scripts/render-landing-cards.test.tsx
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import sharp from "sharp";
import { Document, Page, renderToBuffer } from "@react-pdf/renderer";
import { it } from "vitest";
import { CardFront } from "@/components/pdf/card-front";
import type { NormalizedGame } from "@/lib/normalizer";
import { registerFonts } from "@/lib/print/fonts";
import { CARD } from "@/lib/print/geometry";
import { ARTWORK_WIDTH } from "@/lib/print/images";
import { prepareCard } from "@/lib/print/prepare";
import { ALL_ON } from "@/lib/print/test-helpers";
import { createMeasurer } from "@/lib/print/text-measure";

const APP = process.env.APP_URL || "http://localhost:3000";
const OUT = "public/landing";
const WIDTH_PX = 600;
const PT_PER_MM = 72 / 25.4;

/** BGG ids. The file name is the key. */
const GAMES: Record<string, string> = {
  wingspan: "266192",
  cascadia: "295947",
  "brass-birmingham": "224517",
  everdell: "199792",
  "ark-nova": "342942",
};

const dataUri = (bytes: Buffer, type: string) => `data:${type};base64,${bytes.toString("base64")}`;

/** The blurred copy behind the cover, made the way the browser makes it: shrink, enlarge, light veil. */
async function backdropOf(cover: Buffer): Promise<Buffer> {
  const tiny = await sharp(cover).flatten({ background: "#ffffff" }).resize({ width: 12 }).png().toBuffer();
  const blurred = await sharp(tiny).resize({ width: 324, kernel: "cubic" }).png().toBuffer();
  const { width, height } = await sharp(blurred).metadata();
  const veil = { create: { width: width!, height: height!, channels: 4 as const, background: { r: 255, g: 255, b: 255, alpha: 0.25 } } };
  return sharp(blurred).composite([{ input: veil }]).jpeg({ quality: 80 }).toBuffer();
}

it("renders the landing cards", async () => {
  mkdirSync(OUT, { recursive: true });
  const fontDir = path.join(process.cwd(), "public/fonts");
  registerFonts(fontDir);
  const measurer = await createMeasurer(new Uint8Array(readFileSync(path.join(fontDir, "Montserrat-Regular.ttf"))));

  for (const [name, id] of Object.entries(GAMES)) {
    const game: NormalizedGame = await (await fetch(`${APP}/api/bgg/game/${id}`)).json();
    const card = prepareCard(game, measurer);
    const res = await fetch(`${APP}/_next/image?url=${encodeURIComponent(card.imageUrl)}&w=${ARTWORK_WIDTH}&q=75`, {
      headers: { Accept: "image/jpeg,image/png" },
    });
    if (!res.ok) throw new Error(`${name}: cover answered ${res.status}`);
    const cover = Buffer.from(await res.arrayBuffer());
    const artwork = {
      image: dataUri(cover, res.headers.get("content-type") ?? "image/jpeg"),
      backdrop: dataUri(await backdropOf(cover), "image/jpeg"),
    };

    const pdf = await renderToBuffer(
      <Document>
        <Page size={[CARD.w * PT_PER_MM, CARD.h * PT_PER_MM]}>
          <CardFront card={card} settings={ALL_ON} artwork={artwork} bleed={0} x={0} y={0} />
        </Page>
      </Document>,
    );
    const scale = WIDTH_PX / (CARD.w * PT_PER_MM);
    const page = mupdf.Document.openDocument(pdf, "application/pdf").loadPage(0);
    const png = page.toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false, true).asPNG();
    writeFileSync(`${OUT}/${name}.jpg`, await sharp(Buffer.from(png)).jpeg({ quality: 85 }).toBuffer());
  }
});
