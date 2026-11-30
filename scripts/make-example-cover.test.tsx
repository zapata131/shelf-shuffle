// Draws the box cover of the example game: the title, the jack and "by La Matatena",
// framed by the card-back pattern. Not a test.
//   SAMPLE_OUT=1 npx vitest run scripts/make-example-cover.test.tsx
import { readFileSync } from "node:fs";
import * as fontkit from "fontkit";
import sharp from "sharp";
import { it } from "vitest";
import { BACK_COLOR, BACK_JACKS, JACK_BOX, JACK_PATH, JACK_SPAN } from "@/lib/print/back-pattern";

const OUT = "public/landing/shelf-shuffler-box.jpg";
const SIZE_PX = 828;
/** The cover is a square this many units wide, centred on 0,0. */
const VIEW = 60;
/** The plain plate in the middle that holds the text. The pattern shows around it as a frame. */
const PLATE = 46;

const place = (j: { x: number; y: number; size: number; angle: number }) =>
  `translate(${j.x} ${j.y}) rotate(${j.angle}) scale(${j.size / JACK_SPAN}) translate(${-JACK_BOX / 2} ${-JACK_BOX / 2})`;

/**
 * One line of text as outlines, centred on x = 0, so the picture does not
 * depend on which fonts the machine has installed.
 */
function line(font: fontkit.Font, text: string, size: number, baseline: number, fill: string): string {
  const scale = size / font.unitsPerEm;
  const run = font.layout(text);
  const width = run.positions.reduce((sum, position) => sum + position.xAdvance, 0) * scale;
  let x = -width / 2;
  return run.glyphs
    .map((glyph, i) => {
      // Font outlines have y pointing up, so the scale flips them.
      const path = `<path transform="translate(${x} ${baseline}) scale(${scale} ${-scale})" d="${glyph.path.toSVG()}" fill="${fill}"/>`;
      x += run.positions[i].xAdvance * scale;
      return path;
    })
    .join("");
}

it("draws the example cover", async () => {
  const bold = fontkit.create(readFileSync("public/fonts/Montserrat-Bold.ttf")) as fontkit.Font;
  const regular = fontkit.create(readFileSync("public/fonts/Montserrat-Regular.ttf")) as fontkit.Font;
  const jacks = BACK_JACKS.map((jack) => `<path transform="${place(jack)}" d="${JACK_PATH}" fill="${jack.color}"/>`).join("");
  const half = VIEW / 2;
  const plate = PLATE / 2;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE_PX}" height="${SIZE_PX}" viewBox="${-half} ${-half} ${VIEW} ${VIEW}">
    <rect x="${-half}" y="${-half}" width="${VIEW}" height="${VIEW}" fill="${BACK_COLOR}"/>
    ${jacks}
    <rect x="${-plate}" y="${-plate}" width="${PLATE}" height="${PLATE}" rx="2" fill="${BACK_COLOR}"/>
    <rect x="${-plate + 1.2}" y="${-plate + 1.2}" width="${PLATE - 2.4}" height="${PLATE - 2.4}" rx="1.2" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="0.25"/>
    <path transform="${place({ x: 0, y: -11.5, size: 11, angle: 0 })}" d="${JACK_PATH}" fill="#ffffff"/>
    ${line(bold, "Shelf", 8, 2.5, "#ffffff")}
    ${line(bold, "Shuffler", 8, 11, "#ffffff")}
    ${line(regular, "by La Matatena", 2.6, 17.5, "#ffffff")}
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toFile(OUT);
});
