"use client";

import { useEffect, useState } from "react";
import { FIXTURE_GAMES } from "@/lib/fixtures";
import { deckFileName, generateDeckPdf } from "@/lib/print/generate";
import type { BackStyle, CardSettings, PaperId } from "@/lib/print/types";

const SETTINGS: CardSettings = {
  showTitle: true,
  showDesigner: true,
  showArtist: true,
  showWeight: true,
  showDescription: true,
};

const PAPERS: PaperId[] = ["letter", "a4"];
const BACKS: BackStyle[] = ["color", "line", "none"];

/**
 * Developer page. Builds the deck PDF from the fixture games, with no BGG
 * username and no BGG request, and shows it in the browser's PDF viewer.
 */
export default function DevSheetPage() {
  const [paper, setPaper] = useState<PaperId>("letter");
  const [backStyle, setBackStyle] = useState<BackStyle>("color");
  const [state, setState] = useState<{ status: "building" | "done" | "error"; url?: string; detail?: string }>({ status: "building" });

  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    const started = performance.now();
    generateDeckPdf({ games: FIXTURE_GAMES, paper, backStyle, settings: SETTINGS })
      .then((result) => {
        if (cancelled) return;
        url = URL.createObjectURL(result.blob);
        const detail = `${Math.round(result.blob.size / 1024)} kB in ${Math.round(performance.now() - started)} ms · failed images: ${result.failedImages} · titles with lost characters: ${result.titlesWithLostCharacters}`;
        setState({ status: "done", url, detail });
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) setState({ status: "error", detail: String(error) });
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [paper, backStyle]);

  return (
    <main className="flex h-screen flex-col gap-3 p-4 font-mono text-sm">
      <div className="flex flex-wrap items-center gap-6">
        <fieldset className="flex items-center gap-3">
          <legend className="sr-only">Paper</legend>
          {PAPERS.map((id) => (
            <label key={id} className="flex items-center gap-1">
              <input type="radio" name="paper" checked={paper === id} onChange={() => { setState({ status: "building" }); setPaper(id); }} />
              {id}
            </label>
          ))}
        </fieldset>
        <fieldset className="flex items-center gap-3">
          <legend className="sr-only">Card back</legend>
          {BACKS.map((id) => (
            <label key={id} className="flex items-center gap-1">
              <input type="radio" name="back" checked={backStyle === id} onChange={() => { setState({ status: "building" }); setBackStyle(id); }} />
              back: {id}
            </label>
          ))}
        </fieldset>
        {state.url && (
          <a className="underline" href={state.url} download={deckFileName("fixtures", 1, 1)}>
            download
          </a>
        )}
        <span data-testid="dev-sheet-status" data-status={state.status}>
          {state.status} {state.detail}
        </span>
      </div>
      {state.url && <iframe title="Deck PDF" src={state.url} className="w-full flex-1 border border-zinc-300" />}
    </main>
  );
}
