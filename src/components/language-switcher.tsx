"use client";

import { cn } from "@/lib/utils";
import { useTranslation, type Language } from "@/lib/i18n";

const LANGUAGES: { id: Language; label: string; name: string }[] = [
  { id: "es", label: "ES", name: "Español" },
  { id: "en", label: "EN", name: "English" },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useTranslation();

  return (
    <div className="flex gap-0.5 rounded-lg border border-line bg-surface p-0.5">
      {LANGUAGES.map((language) => (
        <button
          key={language.id}
          type="button"
          onClick={() => setLang(language.id)}
          aria-pressed={lang === language.id}
          aria-label={language.name}
          className={cn(
            "h-7 rounded-md px-2 font-mono text-xs transition-colors",
            lang === language.id ? "bg-raised text-ink" : "text-ink-3 hover:text-ink",
          )}
        >
          {language.label}
        </button>
      ))}
    </div>
  );
}
