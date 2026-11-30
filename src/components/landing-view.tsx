"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { JackMark } from "@/components/card-art";
import { LanguageSwitcher } from "@/components/language-switcher";

interface LandingViewProps {
  onStart: () => void;
}

const CARD_SIZE = { width: 600, height: 840 };

/** Fronts rendered by scripts/render-landing-cards.test.tsx with the card the PDF prints. */
const FRONTS = [
  { src: "/landing/cascadia.jpg", title: "Cascadia", position: "left-[15%] top-[2%] -rotate-12" },
  { src: "/landing/brass-birmingham.jpg", title: "Brass: Birmingham", position: "left-[49%] top-0 rotate-[9deg]" },
  { src: "/landing/wingspan.jpg", title: "Wingspan", position: "left-[2%] top-[40%] -rotate-6" },
  { src: "/landing/everdell.jpg", title: "Everdell", position: "left-[32%] top-[43%] rotate-1" },
  { src: "/landing/ark-nova.jpg", title: "Ark Nova", position: "left-[62%] top-[40%] rotate-6" },
];

const card = "absolute w-[36%] rounded-[4%] shadow-float ring-1 ring-line";

/** A few finished cards on the table, two behind and three in front. */
function CardSpread() {
  return (
    <div className="relative aspect-[10/9] w-full">
      {FRONTS.map((front) => (
        <Image
          key={front.src}
          src={front.src}
          alt={front.title}
          {...CARD_SIZE}
          sizes="(min-width: 1024px) 240px, 36vw"
          priority
          className={cn(card, "h-auto", front.position)}
        />
      ))}
    </div>
  );
}

export function LandingView({ onStart }: LandingViewProps) {
  const { t } = useTranslation();
  const steps = [t.landing.sync, t.landing.customize, t.landing.print];

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <p className="flex items-center gap-2 text-base font-semibold text-ink">
          <JackMark className="size-5 text-accent" />
          {t.app.title}
        </p>
        <LanguageSwitcher />
      </header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-12 lg:grid-cols-[5fr_6fr] lg:gap-16"
      >
        <div>
          <h1 className="text-balance text-4xl font-medium leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
            {t.landing.headline}
          </h1>
          <p className="mt-6 max-w-md text-lg leading-7 text-ink-2">{t.app.slogan}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="button" onClick={onStart} className="btn btn-accent h-11 px-5 text-base">
              {t.landing.get_started}
              <ArrowRight size={18} strokeWidth={1.5} />
            </button>
            <span className="text-sm text-ink-3">{t.landing.no_account}</span>
          </div>

          <ol className="mt-12 space-y-4 border-t border-line pt-8">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="w-4 shrink-0 font-mono text-xs leading-5 text-ink-3">{i + 1}</span>
                <div>
                  <h2 className="text-sm font-medium leading-5 text-ink">{step.title}</h2>
                  <p className="text-sm leading-5 text-ink-2">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <a
            href="https://boardgamegeek.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 inline-block opacity-60 transition-opacity hover:opacity-100"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/bgg-powered.png" alt={t.app.powered_by} className="h-8 object-contain" />
          </a>
        </div>

        <CardSpread />
      </motion.div>
    </div>
  );
}
