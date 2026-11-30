"use client";

import { createElement, useEffect, useRef, useState } from "react";
import type { NormalizedGame } from "@/lib/normalizer";
import { useTranslation } from "@/lib/i18n";
import { CARD } from "@/lib/print/geometry";
import { artworkWidth, fetchArtwork } from "@/lib/print/images";
import { prepareCard } from "@/lib/print/prepare";
import { loadMeasurer } from "@/lib/print/text-measure";
import type { CardSettings } from "@/lib/print/types";

/** On-screen size, the same as the old card: 2.5 in by 3.5 in at 96 px per inch. */
const WIDTH_PX = 240;
const HEIGHT_PX = 336;
const PT_PER_MM = 72 / 25.4;

// Loaded artwork, keyed by image URL and width. The least recently used entry is dropped at 20.
const artworkCache = new Map<string, string | null>();
const CACHE_SIZE = 20;

async function cachedArtwork(url: string, width: number): Promise<string | null> {
  if (!url) return null;
  const key = `${width}|${url}`;
  if (artworkCache.has(key)) {
    const hit = artworkCache.get(key)!;
    artworkCache.delete(key);
    artworkCache.set(key, hit);
    return hit;
  }
  const source = await fetchArtwork(url, width);
  // A failed load is not cached, so the next redraw tries again.
  if (source === null) return null;
  artworkCache.set(key, source);
  if (artworkCache.size > CACHE_SIZE) {
    const [oldestKey, oldest] = artworkCache.entries().next().value!;
    artworkCache.delete(oldestKey);
    if (oldest) URL.revokeObjectURL(oldest);
  }
  return source;
}

let pdfjsReady: Promise<typeof import("pdfjs-dist")> | null = null;
function loadPdfjs() {
  if (!pdfjsReady) {
    pdfjsReady = import("pdfjs-dist").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      return pdfjs;
    });
  }
  return pdfjsReady;
}

/** Builds a one-card PDF with the same component the deck uses, and draws it on a canvas. */
async function drawCard(game: NormalizedGame, settings: CardSettings, isStale: () => boolean): Promise<HTMLCanvasElement | null> {
  const [measurer, { pdf, Document, Page }, { CardFront }, { registerFonts }, pdfjs] = await Promise.all([
    loadMeasurer(),
    import("@react-pdf/renderer"),
    import("@/components/pdf/card-front"),
    import("@/lib/print/fonts"),
    loadPdfjs(),
  ]);
  registerFonts();
  const card = prepareCard(game, measurer);
  const artwork = await cachedArtwork(card.imageUrl, artworkWidth(settings));
  if (isStale()) return null;

  const page = createElement(
    Page,
    { size: [CARD.w * PT_PER_MM, CARD.h * PT_PER_MM] },
    createElement(CardFront, { card, settings, artwork, bleed: 0, x: 0, y: 0 }),
  );
  const blob = await pdf(createElement(Document, null, page)).toBlob();
  if (isStale()) return null;

  const task = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
  try {
    const pdfPage = await (await task.promise).getPage(1);
    const scale = (WIDTH_PX * (window.devicePixelRatio || 1)) / (CARD.w * PT_PER_MM);
    const viewport = pdfPage.getViewport({ scale });
    const canvas = window.document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await pdfPage.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport }).promise;
    return canvas;
  } finally {
    await task.destroy();
  }
}

interface CardPreviewProps {
  game: NormalizedGame;
  settings: CardSettings;
}

/**
 * The card for the selected game, drawn from the same PDF component that is printed.
 * The previous card stays on screen until the next one is ready.
 */
export function CardPreview({ game, settings }: CardPreviewProps) {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sequence = useRef(0);
  const [failed, setFailed] = useState(false);
  const { showTitle, showDesigner, showArtist, showWeight, showDescription } = settings;

  useEffect(() => {
    const id = ++sequence.current;
    const isStale = () => sequence.current !== id;
    drawCard(game, { showTitle, showDesigner, showArtist, showWeight, showDescription }, isStale)
      .then((drawn) => {
        const canvas = canvasRef.current;
        if (!drawn || !canvas || isStale()) return;
        canvas.width = drawn.width;
        canvas.height = drawn.height;
        canvas.getContext("2d")!.drawImage(drawn, 0, 0);
        canvas.dataset.card = game.id;
        canvas.dataset.drawn = String(id);
        setFailed(false);
      })
      .catch((error) => {
        console.error("Card preview failed:", error);
        if (!isStale()) setFailed(true);
      });
  }, [game, showTitle, showDesigner, showArtist, showWeight, showDescription]);

  return (
    <div className="relative bg-white rounded-lg overflow-hidden" style={{ width: WIDTH_PX, height: HEIGHT_PX }}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={game.title}
        data-testid="card-preview"
        style={{ width: WIDTH_PX, height: HEIGHT_PX, display: failed ? "none" : "block" }}
      />
      {failed && (
        <p role="alert" className="absolute inset-0 flex items-center justify-center px-8 text-center text-xs font-bold text-zinc-400">
          {t.print.error}
        </p>
      )}
    </div>
  );
}
