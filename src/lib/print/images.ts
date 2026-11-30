import type { Artwork, ArtworkMap } from "./types";

/**
 * Artwork loading. Browser only.
 *
 * The PDF library needs the image bytes, and BGG's image host sends no
 * cross-origin header, so each image is fetched through the Next.js image
 * optimizer on this origin. The optimizer also resizes it.
 */

const CONCURRENCY = 4;
const TIMEOUT_MS = 20000;

/**
 * The whole cover is always shown, so it is never wider than the 63.5 mm card:
 * 828 px is at least 331 dpi. 828 is a Next.js default width.
 */
export const ARTWORK_WIDTH = 828;

function optimizerUrl(url: string): string {
  return `/_next/image?url=${encodeURIComponent(url)}&w=${ARTWORK_WIDTH}&q=75`;
}

function canvasOf(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d")!;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  return [canvas, context];
}

/**
 * Makes the blurred copy that sits behind the cover. The image is shrunk to a
 * few pixels and enlarged again in steps, which blurs it in every browser
 * without canvas filters. The result is a small JPEG.
 */
export async function makeBackdrop(blob: Blob): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(blob);
    const ratio = bitmap.height / bitmap.width;
    // White first, so transparent artwork does not blur to black.
    let [canvas, context] = canvasOf(12, 12 * ratio);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    for (const width of [36, 108, 324]) {
      const [larger, largerContext] = canvasOf(width, width * ratio);
      largerContext.drawImage(canvas, 0, 0, larger.width, larger.height);
      [canvas, context] = [larger, largerContext];
    }
    // A light veil keeps the sharp cover in front easy to tell from its backdrop.
    context.fillStyle = "rgba(255, 255, 255, 0.25)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
    return jpeg ? URL.createObjectURL(jpeg) : null;
  } catch {
    return null;
  }
}

/** Fetches one image and its blurred backdrop, or null if the image could not be loaded. */
export async function fetchArtwork(url: string): Promise<Artwork | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    // Without this header the optimizer may answer with WebP, which the PDF library cannot read.
    const res = await fetch(optimizerUrl(url), { headers: { Accept: "image/jpeg,image/png" }, signal: controller.signal });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png)/.test(type)) return null;
    const blob = await res.blob();
    return { image: URL.createObjectURL(blob), backdrop: await makeBackdrop(blob) };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Loads every distinct, non-empty URL, four at a time. A failed load maps to null. */
export async function loadArtwork(
  urls: string[],
  onProgress?: (done: number, total: number) => void,
): Promise<ArtworkMap> {
  const unique = [...new Set(urls.filter(Boolean))];
  const map: ArtworkMap = new Map();
  let next = 0;
  let done = 0;
  onProgress?.(0, unique.length);
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, unique.length) }, async () => {
      while (next < unique.length) {
        const url = unique[next++];
        map.set(url, await fetchArtwork(url));
        onProgress?.(++done, unique.length);
      }
    }),
  );
  return map;
}

export function revokeArtwork(artwork: Artwork | null) {
  if (!artwork) return;
  URL.revokeObjectURL(artwork.image);
  if (artwork.backdrop) URL.revokeObjectURL(artwork.backdrop);
}

export function releaseArtwork(map: ArtworkMap) {
  for (const artwork of map.values()) revokeArtwork(artwork);
  map.clear();
}
