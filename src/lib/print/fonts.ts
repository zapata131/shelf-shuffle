import { Font } from "@react-pdf/renderer";

let registered = false;

/**
 * Registers Montserrat with the PDF library and turns hyphenation off.
 * `basePath` is a URL prefix in the browser and a folder on disk in the Node tests.
 */
export function registerFonts(basePath = "/fonts") {
  if (registered) return;
  Font.register({
    family: "Montserrat",
    fonts: [
      { src: `${basePath}/Montserrat-Regular.ttf` },
      { src: `${basePath}/Montserrat-Bold.ttf`, fontWeight: 700 },
    ],
  });
  // Description fitting counts whole words, so the library must never break one.
  Font.registerHyphenationCallback((word) => [word]);
  registered = true;
}
