"use client";

import { Palette, PencilRuler, Info, Brain, Type, Download, Settings as SettingsIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, useTranslation } from "@/lib/i18n";
import { deckParts, type ProgressPhase } from "@/lib/print/generate";
import { BACK_STYLES, PAPER_IDS } from "@/lib/print/settings";
import type { BackStyle, CardSettings, PaperId } from "@/lib/print/types";
import { JackMark } from "@/components/card-art";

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

const sectionLabel = "mb-2 text-xs text-ink-3";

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
      <legend className={sectionLabel}>{legend}</legend>
      <div className="flex gap-0.5 rounded-lg bg-raised p-0.5">
        {options.map((option) => (
          <label
            key={option.id}
            className={cn(
              "flex h-8 flex-1 cursor-pointer items-center justify-center rounded-md text-sm transition-colors",
              "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
              value === option.id ? "bg-surface font-medium text-ink shadow-small" : "text-ink-2 hover:text-ink",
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
    { id: "showDesigner", label: t.sidebar.controls.designer, icon: PencilRuler },
    { id: "showArtist", label: t.sidebar.controls.artist, icon: Palette },
    { id: "showWeight", label: t.sidebar.controls.weight, icon: Brain },
    { id: "showDescription", label: t.sidebar.controls.description, icon: Info },
  ];

  const parts = deckParts(deckCount);
  const busy = progress !== null;
  const status = !progress
    ? t.print.hint
    : progress.phase === "artwork"
      ? format(t.print.loading_artwork, { done: progress.done, total: progress.total })
      : t.print.building;

  return (
    <div className="flex h-screen w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-line bg-surface p-4">
      <h1 className="flex h-8 items-center gap-2 px-2 text-base font-semibold text-ink">
        <JackMark className="size-5 text-accent" />
        {t.app.title}
      </h1>

      <div>
        <h2 className={cn(sectionLabel, "px-2")}>{t.sidebar.anatomy}</h2>
        <div className="space-y-0.5">
          {controls.map((control) => {
            const on = settings[control.id as keyof CardSettings];
            return (
              <button
                key={control.id}
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => onToggle(control.id)}
                className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-sm text-ink transition-colors hover:bg-raised"
              >
                <control.icon size={16} strokeWidth={1.5} className="text-ink-3" />
                <span className="flex-1 text-left">{control.label}</span>
                <span className={cn("relative h-4 w-7 rounded-full transition-colors", on ? "bg-ink" : "bg-ink/15")}>
                  <span
                    className={cn(
                      "absolute left-0.5 top-0.5 size-3 rounded-full bg-white transition-transform",
                      on && "translate-x-3",
                    )}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4 px-2">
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

      <div className="mt-auto space-y-4">
        <div className="space-y-2 px-2">
          {parts.length <= 1 ? (
            <button type="button" onClick={() => onDownload(1)} disabled={deckCount === 0 || busy} className="btn btn-accent w-full">
              <Download size={16} strokeWidth={1.5} />
              {t.print.download}
              <span className="font-mono text-xs tabular-nums opacity-80">{deckCount}</span>
            </button>
          ) : (
            parts.map(([start, end], index) => (
              <button key={start} type="button" onClick={() => onDownload(index + 1)} disabled={busy} className="btn btn-accent w-full tabular-nums">
                <Download size={16} strokeWidth={1.5} />
                {format(t.print.part, { i: index + 1, from: start + 1, to: end })}
              </button>
            ))
          )}
          <p role="status" className="min-h-4 text-center text-xs tabular-nums text-ink-3">
            {status}
          </p>
        </div>

        {bggUsername && (
          <div className="flex items-center gap-2.5 border-t border-line px-2 pt-4">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-raised text-xs font-medium uppercase text-ink-2">
              {bggUsername.charAt(0)}
            </div>
            <p className="min-w-0 flex-1 truncate text-sm text-ink">{bggUsername}</p>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t.sidebar.account_settings}
              title={t.sidebar.account_settings}
              className="flex size-8 items-center justify-center rounded-lg text-ink-3 transition-colors hover:bg-raised hover:text-ink"
            >
              <SettingsIcon size={16} strokeWidth={1.5} />
            </button>
          </div>
        )}

        <a
          href="https://boardgamegeek.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex justify-center opacity-60 transition-opacity hover:opacity-100"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bgg-powered.png" alt={t.app.powered_by} className="h-6 object-contain" />
        </a>
      </div>
    </div>
  );
}
