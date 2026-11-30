"use client";

import { useState, useEffect, useMemo } from "react";
import { Sidebar } from "@/components/sidebar";
import Image from "next/image";
import { CardPreview } from "@/components/card-preview";
import { SettingsModal } from "@/components/settings-modal";
import { Search, Loader2, Plus, Minus, Check, RefreshCw } from "lucide-react";
import { NormalizedGame } from "@/lib/normalizer";
import { cn } from "@/lib/utils";
import { useLibrary } from "@/lib/contexts/library-context";
import { usePrint } from "@/lib/contexts/print-context";
import { useToast } from "@/lib/contexts/toast-context";
import { format, useTranslation } from "@/lib/i18n";
import { deckFileName, deckParts, downloadBlob, generateDeckPdf, type ProgressPhase } from "@/lib/print/generate";
import { BACK_STYLE_KEY, CARD_SETTINGS_KEY, DEFAULT_CARD_SETTINGS, PAPER_KEY, readBackStyle, readCardSettings, readPaper } from "@/lib/print/settings";
import type { BackStyle, CardSettings, PaperId } from "@/lib/print/types";
import { CARD } from "@/lib/print/geometry";
import { CardBackArt, CropMarks } from "@/components/card-art";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LandingView } from "@/components/landing-view";
import { exampleGame } from "@/lib/example-game";

const USERNAME_KEY = "shelf_shuffle_bgg_username";

export default function Home() {
  const { t } = useTranslation();
  const [bggUsername, setBggUsername] = useState("");
  const [started, setStarted] = useState(false);
  const [bggInput, setBggInput] = useState("");
  const [search, setSearch] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const {
    loading,
    selectedGame,
    loadingDetails,
    fetchCollection,
    clearCollection,
    loadGameDetails,
    filteredCollection
  } = useLibrary();

  const {
    printDeck,
    bulkLoading,
    toggleDeckItem,
    addToDeck,
    removeFromDeck,
    addAllToDeck,
    clearDeck
  } = usePrint();

  const toast = useToast();

  const [settings, setSettings] = useState<CardSettings>(DEFAULT_CARD_SETTINGS);

  // The card switches, paper and card back are saved in this browser. The first render uses the
  // defaults, so the server and the browser render the same thing.
  const [paper, setPaper] = useState<PaperId>("letter");
  const [backStyle, setBackStyle] = useState<BackStyle>("color");
  useEffect(() => {
    setPaper(readPaper());
    setBackStyle(readBackStyle());
    setSettings(readCardSettings());
  }, []);
  const changePaper = (value: PaperId) => {
    setPaper(value);
    localStorage.setItem(PAPER_KEY, value);
  };
  const changeBackStyle = (value: BackStyle) => {
    setBackStyle(value);
    localStorage.setItem(BACK_STYLE_KEY, value);
  };

  const [progress, setProgress] = useState<{ phase: ProgressPhase; done: number; total: number } | null>(null);

  /** Builds and downloads one part of the deck. Part numbers start at 1. */
  const handleDownload = async (part: number) => {
    const parts = deckParts(printDeck.length);
    const range = parts[part - 1];
    if (!range || progress) return;
    setProgress({ phase: "artwork", done: 0, total: range[1] - range[0] });
    try {
      const result = await generateDeckPdf({
        games: printDeck.slice(range[0], range[1]),
        paper,
        backStyle,
        settings,
        onProgress: (phase, done, total) => setProgress({ phase, done, total }),
      });
      downloadBlob(result.blob, deckFileName(bggUsername, part, parts.length));
      toast.success(t.print.ready);
      if (result.failedImages > 0) toast.error(format(t.print.failed_images, { n: result.failedImages }));
      if (result.titlesWithLostCharacters > 0) toast.error(format(t.print.lost_characters, { n: result.titlesWithLostCharacters }));
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error(t.print.error);
    } finally {
      setProgress(null);
    }
  };

  // Restore the BGG username saved in this browser. No account is needed.
  useEffect(() => {
    const saved = localStorage.getItem(USERNAME_KEY);
    if (saved) {
      setBggUsername(saved);
      // The collection saved in this browser is shown at once. Refresh asks BGG again.
      fetchCollection(saved, { cached: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateBGGUsername = async (newUsername?: string) => {
    const targetUsername = (newUsername || bggInput).trim();
    if (!targetUsername) return;

    localStorage.setItem(USERNAME_KEY, targetUsername);
    setBggUsername(targetUsername);
    clearCollection();
    await fetchCollection(targetUsername);
  };

  const handleToggle = (key: string) => {
    const next = { ...settings, [key]: !settings[key as keyof CardSettings] };
    setSettings(next);
    localStorage.setItem(CARD_SETTINGS_KEY, JSON.stringify(next));
  };

  const results = filteredCollection(search);
  // Before a username is entered, the preview shows an example game. It cannot be added to the deck.
  const isExample = !bggUsername && selectedGame === null;
  // Memoized, so the preview is redrawn only when the language changes.
  const example = useMemo(() => exampleGame(t.dashboard.example_description), [t]);
  const previewGame = isExample ? example : selectedGame;
  const selectedInDeck = selectedGame !== null && printDeck.some((g: NormalizedGame) => g.id === selectedGame.id);

  return (
    <main className="flex min-h-screen bg-page text-ink">
      {!bggUsername && !started ? (
        <LandingView onStart={() => setStarted(true)} />
      ) : (
        <>
          <Sidebar
            settings={settings}
            onToggle={handleToggle}
            paper={paper}
            onPaperChange={changePaper}
            backStyle={backStyle}
            onBackStyleChange={changeBackStyle}
            deckCount={printDeck.length}
            onDownload={handleDownload}
            progress={progress}
            bggUsername={bggUsername}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />

          <SettingsModal
            key={bggUsername}
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            currentUsername={bggUsername}
            onUpdate={updateBGGUsername}
          />

          {/* Library */}
          <div className="flex h-screen w-80 shrink-0 flex-col border-r border-line bg-surface">
            <div className="space-y-3 border-b border-line p-4">
              {!bggUsername ? (
                <form
                  className="space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateBGGUsername();
                  }}
                >
                  <div>
                    <h3 className="text-sm font-medium text-ink">{t.dashboard.connect}</h3>
                    <p className="text-xs text-ink-3">{t.dashboard.setup_desc}</p>
                  </div>
                  <input
                    type="text"
                    autoFocus
                    aria-label={t.dashboard.username_placeholder}
                    placeholder={t.dashboard.username_placeholder}
                    value={bggInput}
                    onChange={(e) => setBggInput(e.target.value)}
                    className="field"
                  />
                  <button type="submit" disabled={loading || !bggInput.trim()} className="btn btn-ink w-full">
                    {loading && <Loader2 className="animate-spin" size={16} strokeWidth={1.5} />}
                    {t.dashboard.sync_button}
                  </button>
                </form>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs text-ink-3">{t.dashboard.library_label}</h3>
                      <p className="truncate text-sm font-medium text-ink">{bggUsername}</p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-ink-3">{results.length}</span>
                    <button
                      type="button"
                      onClick={() => fetchCollection(bggUsername)}
                      disabled={loading}
                      aria-label={t.dashboard.refresh_collection}
                      title={t.dashboard.refresh_collection}
                      className="flex size-8 items-center justify-center rounded-lg text-ink-3 transition-colors hover:bg-raised hover:text-ink disabled:opacity-50"
                    >
                      <RefreshCw className={cn(loading && "animate-spin")} size={16} strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" size={16} strokeWidth={1.5} />
                    <input
                      type="search"
                      aria-label={t.dashboard.search_placeholder}
                      placeholder={t.dashboard.search_placeholder}
                      className="field pl-9"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addAllToDeck(results)}
                      disabled={loading || bulkLoading || results.length === 0}
                      className="btn btn-quiet h-8 flex-1 px-3"
                    >
                      {bulkLoading && <Loader2 className="animate-spin" size={16} strokeWidth={1.5} />}
                      {t.dashboard.add_all}
                    </button>
                    <button
                      type="button"
                      onClick={clearDeck}
                      disabled={printDeck.length === 0}
                      className="btn btn-quiet h-8 flex-1 px-3 hover:text-negative"
                    >
                      {t.dashboard.clear_queue}
                    </button>
                  </div>

                  <p className="text-xs text-ink-3">{t.dashboard.sync_reminder}</p>
                </>
              )}
            </div>

            <ul className="flex-1 space-y-0.5 overflow-y-auto p-2">
              {results.map((item) => {
                const inQueue = printDeck.some((g: NormalizedGame) => g.id === item.id);
                const isSelected = selectedGame?.id === item.id;
                return (
                  <li
                    key={item.id}
                    className={cn(
                      "flex items-center gap-1 rounded-lg pr-2 transition-colors",
                      isSelected ? "bg-raised" : "hover:bg-raised/60",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => loadGameDetails(item.id)}
                      aria-current={isSelected}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-2 text-left"
                    >
                      <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-raised">
                        {item.thumbnail && (
                          <Image src={item.thumbnail} alt="" fill sizes="40px" className="object-cover" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">{item.name}</span>
                        <span className="block font-mono text-xs tabular-nums text-ink-3">{item.yearpublished || "—"}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => toggleDeckItem(e, item)}
                      aria-pressed={inQueue}
                      aria-label={inQueue ? t.dashboard.remove_from_queue : t.dashboard.add_to_queue}
                      title={inQueue ? t.dashboard.remove_from_queue : t.dashboard.add_to_queue}
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                        inQueue ? "bg-accent text-white hover:bg-accent-strong" : "text-ink-3 hover:bg-ink/5 hover:text-ink",
                      )}
                    >
                      {inQueue ? <Check size={16} strokeWidth={1.5} /> : <Plus size={16} strokeWidth={1.5} />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Preview workspace: the card at its real size, with the cut marks of the printed sheet. */}
          <div className="flex h-screen min-w-0 flex-1 flex-col bg-raised">
            <header className="flex h-14 shrink-0 items-center justify-between px-6">
              <h2 className="text-sm text-ink-2">{t.dashboard.live_preview}</h2>
              <LanguageSwitcher />
            </header>

            <div className="flex flex-1 flex-col items-center justify-center gap-10 overflow-auto p-8">
              <div className="flex flex-wrap justify-center gap-x-16 gap-y-12">
                <figure className="flex flex-col items-center gap-6">
                  <CropMarks>
                    {previewGame ? (
                      <div className={cn("relative rounded-lg shadow-float transition-opacity", loadingDetails && "opacity-50")}>
                        <CardPreview game={previewGame} settings={settings} />
                      </div>
                    ) : (
                      <div className="flex h-[336px] w-[240px] items-center justify-center rounded-lg border border-dashed border-ink/20 px-8 text-center text-sm text-ink-3">
                        {loadingDetails ? "" : t.dashboard.select_game}
                      </div>
                    )}
                    {loadingDetails && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="animate-spin text-ink-2" size={24} strokeWidth={1.5} />
                      </div>
                    )}
                  </CropMarks>
                  <figcaption className="font-mono text-xs tabular-nums text-ink-3">
                    {loadingDetails
                      ? t.dashboard.fetching_details
                      : `${isExample ? t.dashboard.example : t.dashboard.front} · ${CARD.w} × ${CARD.h} mm`}
                  </figcaption>
                </figure>

                {backStyle !== "none" && (
                  <figure className="flex flex-col items-center gap-6">
                    <CropMarks>
                      <CardBackArt style={backStyle} className="block h-[336px] w-[240px] rounded-lg shadow-float" />
                    </CropMarks>
                    <figcaption className="font-mono text-xs text-ink-3">{t.print.back}</figcaption>
                  </figure>
                )}
              </div>

              <div className="h-9">
                {selectedGame && !loadingDetails && (
                  <button
                    type="button"
                    onClick={() => (selectedInDeck ? removeFromDeck(selectedGame) : addToDeck(selectedGame))}
                    className={cn("btn", selectedInDeck ? "btn-quiet" : "btn-ink")}
                  >
                    {selectedInDeck ? <Minus size={16} strokeWidth={1.5} /> : <Plus size={16} strokeWidth={1.5} />}
                    {selectedInDeck ? t.dashboard.remove_from_queue : t.dashboard.add_to_queue}
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
