import type { ArtworkMap, CardSettings } from "./types";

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
 * 828 px across the 66.5 mm artwork block is 316 dpi. With the description
 * hidden the artwork can fill the card, so a larger image is requested.
 * Both widths are Next.js defaults.
 */
export function artworkWidth(settings: CardSettings): 828 | 1080 {
  return settings.showDescription ? 828 : 1080;
}

function optimizerUrl(url: string, width: number): string {
  return `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=75`;
}

/** Fetches one image and returns a blob URL, or null if it could not be loaded. */
export async function fetchArtwork(url: string, width: number): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    // Without this header the optimizer may answer with WebP, which the PDF library cannot read.
    const res = await fetch(optimizerUrl(url, width), { headers: { Accept: "image/jpeg,image/png" }, signal: controller.signal });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png)/.test(type)) return null;
    return URL.createObjectURL(await res.blob());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Loads every distinct, non-empty URL, four at a time. A failed load maps to null. */
export async function loadArtwork(
  urls: string[],
  width: number,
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
        map.set(url, await fetchArtwork(url, width));
        onProgress?.(++done, unique.length);
      }
    }),
  );
  return map;
}

export function releaseArtwork(map: ArtworkMap) {
  for (const blobUrl of map.values()) if (blobUrl) URL.revokeObjectURL(blobUrl);
  map.clear();
}
