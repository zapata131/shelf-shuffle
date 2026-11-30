"use client";

import { SwatchBook, User, Info, Scale, Type, Settings as SettingsIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";

interface SidebarProps {
  settings: {
    showTitle: boolean;
    showDesigner: boolean;
    showArtist: boolean;
    showWeight: boolean;
    showDescription: boolean;
  };
  onToggle: (key: string) => void;
  deckCount: number;
  onPrint: () => void;
  bggUsername?: string;
  onOpenSettings?: () => void;
}

export function Sidebar({
  settings,
  onToggle,
  deckCount, 
  onPrint,
  bggUsername,
  onOpenSettings
}: SidebarProps) {
  const { t } = useTranslation();
  const controls = [
    { id: "showTitle", label: t.sidebar.controls.title, icon: Type },
    { id: "showDesigner", label: t.sidebar.controls.designer, icon: User },
    { id: "showArtist", label: t.sidebar.controls.artist, icon: SwatchBook },
    { id: "showWeight", label: t.sidebar.controls.weight, icon: Scale },
    { id: "showDescription", label: t.sidebar.controls.description, icon: Info },
  ];

  return (
    <div className="w-64 bg-white/50 backdrop-blur-xl border-r border-zinc-200 h-screen p-6 flex flex-col gap-8 shadow-sm">
      <div>
        <h1 className="text-xl font-bold text-primary tracking-tight mb-1">{t.app.title}</h1>
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-[0.1em]">{t.sidebar.engine}</p>
      </div>


      <div className="space-y-6">
        <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{t.sidebar.anatomy}</h2>

        <div className="space-y-3">
          {controls.map((control) => (
            <button
              key={control.id}
              onClick={() => onToggle(control.id)}
              className={cn(
                "w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-200 group text-xs font-black uppercase tracking-wider",
                settings[control.id as keyof typeof settings]
                  ? "bg-primary/5 border-primary/20 text-primary shadow-sm"
                  : "bg-white border-zinc-100 text-zinc-400 hover:border-zinc-200"
              )}
            >
              <div className="flex items-center gap-3">
                <control.icon size={16} className={cn("transition-colors", settings[control.id as keyof typeof settings] ? "text-primary" : "text-zinc-300")} />
                <span>{control.label}</span>
              </div>
              <div className={cn(
                "w-7 h-3.5 rounded-full relative transition-colors duration-200",
                settings[control.id as keyof typeof settings] ? "bg-primary" : "bg-zinc-200"
              )}>
                <div className={cn(
                  "absolute top-0.5 w-2.5 h-2.5 bg-white rounded-full transition-all duration-200",
                  settings[control.id as keyof typeof settings] ? "left-4" : "left-0.5"
                )} />
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto space-y-4">
        {/* BGG username and settings */}
        {bggUsername && (
          <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 shadow-inner flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase border border-primary/10">
                {bggUsername.charAt(0)}
              </div>
              <p className="flex-1 min-w-0 text-xs font-black text-zinc-900 truncate">{bggUsername}</p>
            </div>

            <div className="h-px bg-zinc-200 w-full" />

            <button
              onClick={onOpenSettings}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-primary hover:bg-primary/5 rounded-xl transition-all group"
            >
              <SettingsIcon size={14} className="group-hover:rotate-45 transition-transform" />
              {t.sidebar.account_settings}
            </button>
          </div>
        )}

        <button
          onClick={onPrint}
          disabled={deckCount === 0}
          className="w-full bg-primary text-white py-4 px-4 rounded-xl font-black uppercase tracking-widest text-[9px] shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none"
        >
          {t.sidebar.prepare_queue} ({deckCount})
        </button>

        <a
          href="https://boardgamegeek.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center pt-2 opacity-20 grayscale hover:opacity-100 transition-all duration-300 hover:scale-110"
        >
          <img src="/bgg-powered.png" alt="Powered by BGG" className="h-6 object-contain" />
        </a>
      </div>
    </div>
  );
}
