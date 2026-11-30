"use client";

import { SwatchBook, User, Info, Scale, Type, Download, Settings as SettingsIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, useTranslation } from "@/lib/i18n";
import { deckParts, type ProgressPhase } from "@/lib/print/generate";
import { BACK_STYLES, PAPER_IDS } from "@/lib/print/settings";
import type { BackStyle, CardSettings, PaperId } from "@/lib/print/types";

interface SidebarProps {
  settings: CardSettings;
  onToggle: (key: string) => void;
  paper: PaperId;
  onPaperChange: (paper: PaperId) => void;
  backStyle: BackStyle;
  onBackStyleChange: (style: BackStyle) => void;
  deckCount: number;
  /** Part numbers start at 1. */
  onDownload: (part: number) => void;
  /** Null when nothing is being generated. */
  progress: { phase: ProgressPhase; done: number; total: number } | null;
  bggUsername?: string;
  onOpenSettings?: () => void;
}

/** A row of radio buttons styled as one control. The inputs stay native, so keyboard and screen readers work. */
function Choice<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">{legend}</legend>
      <div className="flex rounded-xl border border-zinc-100 bg-white p-0.5 gap-0.5">
        {options.map((option) => (
          <label
            key={option.id}
            className={cn(
              "flex-1 text-center py-1.5 rounded-[10px] text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors",
              "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary",
              value === option.id ? "bg-primary text-white" : "text-zinc-400 hover:text-zinc-600",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Sidebar({
  settings,
  onToggle,
  paper,
  onPaperChange,
  backStyle,
  onBackStyleChange,
  deckCount,
  onDownload,
  progress,
  bggUsername,
  onOpenSettings,
}: SidebarProps) {
  const { t } = useTranslation();

  const controls = [
    { id: "showTitle", label: t.sidebar.controls.title, icon: Type },
    { id: "showDesigner", label: t.sidebar.controls.designer, icon: User },
    { id: "showArtist", label: t.sidebar.controls.artist, icon: SwatchBook },
    { id: "showWeight", label: t.sidebar.controls.weight, icon: Scale },
    { id: "showDescription", label: t.sidebar.controls.description, icon: Info },
  ];

  const parts = deckParts(deckCount);
  const busy = progress !== null;
  const status = !progress
    ? t.print.hint
    : progress.phase === "artwork"
      ? format(t.print.loading_artwork, { done: progress.done, total: progress.total })
      : t.print.building;

  const downloadButton =
    "w-full bg-primary text-white py-3 px-4 rounded-xl font-black uppercase tracking-widest text-[9px] shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2";

  return (
    <div className="w-64 bg-white/50 backdrop-blur-xl border-r border-zinc-200 h-screen p-6 flex flex-col gap-6 shadow-sm overflow-y-auto">
      <div>
        <h1 className="text-xl font-bold text-primary tracking-tight mb-1">{t.app.title}</h1>
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-[0.1em]">{t.sidebar.engine}</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{t.sidebar.anatomy}</h2>

        <div className="space-y-2">
          {controls.map((control) => {
            const on = settings[control.id as keyof CardSettings];
            return (
              <button
                key={control.id}
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => onToggle(control.id)}
                className={cn(
                  "w-full flex items-center justify-between p-2.5 rounded-xl border transition-all duration-200 group text-xs font-black uppercase tracking-wider",
                  on ? "bg-primary/5 border-primary/20 text-primary shadow-sm" : "bg-white border-zinc-100 text-zinc-400 hover:border-zinc-200",
                )}
              >
                <div className="flex items-center gap-3">
                  <control.icon size={16} className={cn("transition-colors", on ? "text-primary" : "text-zinc-300")} />
                  <span>{control.label}</span>
                </div>
                <div className={cn("w-7 h-3.5 rounded-full relative transition-colors duration-200", on ? "bg-primary" : "bg-zinc-200")}>
                  <div className={cn("absolute top-0.5 w-2.5 h-2.5 bg-white rounded-full transition-all duration-200", on ? "left-4" : "left-0.5")} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <Choice
          legend={t.print.paper}
          name="paper"
          value={paper}
          onChange={onPaperChange}
          options={PAPER_IDS.map((id) => ({ id, label: id === "letter" ? t.print.paper_letter : t.print.paper_a4 }))}
        />
        <Choice
          legend={t.print.back}
          name="back-style"
          value={backStyle}
          onChange={onBackStyleChange}
          options={BACK_STYLES.map((id) => ({
            id,
            label: id === "color" ? t.print.back_color : id === "line" ? t.print.back_line : t.print.back_none,
          }))}
        />
      </div>

      <div className="mt-auto space-y-3">
        {bggUsername && (
          <div className="p-3 bg-zinc-50 rounded-2xl border border-zinc-100 shadow-inner flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase border border-primary/10 shrink-0">
              {bggUsername.charAt(0)}
            </div>
            <p className="flex-1 min-w-0 text-xs font-black text-zinc-900 truncate">{bggUsername}</p>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t.sidebar.account_settings}
              title={t.sidebar.account_settings}
              className="p-2 text-zinc-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
            >
              <SettingsIcon size={14} />
            </button>
          </div>
        )}

        <div className="space-y-2">
          {parts.length <= 1 ? (
            <button type="button" onClick={() => onDownload(1)} disabled={deckCount === 0 || busy} className={downloadButton}>
              <Download size={14} />
              {t.print.download} ({deckCount})
            </button>
          ) : (
            parts.map(([start, end], index) => (
              <button key={start} type="button" onClick={() => onDownload(index + 1)} disabled={busy} className={downloadButton}>
                <Download size={14} />
                {format(t.print.part, { i: index + 1, from: start + 1, to: end })}
              </button>
            ))
          )}
          <p role="status" className="text-[10px] text-zinc-500 font-medium text-center leading-tight min-h-[1.25rem]">
            {status}
          </p>
        </div>

        <a
          href="https://boardgamegeek.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center opacity-20 grayscale hover:opacity-100 transition-all duration-300"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bgg-powered.png" alt="Powered by BGG" className="h-6 object-contain" />
        </a>
      </div>
    </div>
  );
}
