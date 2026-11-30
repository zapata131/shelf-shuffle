import type { ReactNode } from "react";
import {
  BACK_COLOR, BACK_JACKS, JACK_BOX, JACK_PATH, JACK_SPAN,
  LINE_COLOR, LINE_DOTS, LINE_JACKS, LINE_JACK_PATHS, LINE_WIDTH,
} from "@/lib/print/back-pattern";
import { CARD } from "@/lib/print/geometry";
import { cn } from "@/lib/utils";

const place = (j: { x: number; y: number; size: number; angle: number }) =>
  `translate(${j.x} ${j.y}) rotate(${j.angle}) scale(${j.size / JACK_SPAN}) translate(${-JACK_BOX / 2} ${-JACK_BOX / 2})`;

/**
 * The jacks of one card back, for an SVG whose origin is the centre of the card
 * and whose unit is the millimetre. The same data and transforms as the printed back.
 */
export function BackJacks({ style }: { style: "color" | "line" }) {
  if (style === "color") {
    return BACK_JACKS.map((jack, i) => <path key={i} transform={place(jack)} d={JACK_PATH} fill={jack.color} />);
  }
  return (
    <>
      {LINE_JACKS.map((jack, i) => (
        <path
          key={i}
          transform={place(jack)}
          d={LINE_JACK_PATHS[jack.variant]}
          fill={jack.filled ? LINE_COLOR : "none"}
          stroke={LINE_COLOR}
          strokeWidth={LINE_WIDTH / (jack.size / JACK_SPAN)}
          strokeLinejoin="round"
        />
      ))}
      {LINE_DOTS.map((dot, i) => (
        <circle
          key={`d${i}`}
          cx={dot.x}
          cy={dot.y}
          r={dot.r}
          fill={dot.filled ? LINE_COLOR : "none"}
          stroke={dot.filled ? "none" : LINE_COLOR}
          strokeWidth={LINE_WIDTH}
        />
      ))}
    </>
  );
}

/** One card back at cut size, drawn on screen as it prints. */
export function CardBackArt({ style, className }: { style: "color" | "line"; className?: string }) {
  return (
    <svg
      viewBox={`${-CARD.w / 2} ${-CARD.h / 2} ${CARD.w} ${CARD.h}`}
      className={className}
      style={{ backgroundColor: style === "color" ? BACK_COLOR : "#ffffff" }}
      aria-hidden
    >
      <BackJacks style={style} />
    </svg>
  );
}

/** The jack from the card back, as the product mark. */
export function JackMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d={JACK_PATH} fill="currentColor" />
    </svg>
  );
}

const MARKS = [
  "-left-4 top-0 h-px w-3", "left-0 -top-4 h-3 w-px",
  "-right-4 top-0 h-px w-3", "right-0 -top-4 h-3 w-px",
  "-left-4 bottom-0 h-px w-3", "left-0 -bottom-4 h-3 w-px",
  "-right-4 bottom-0 h-px w-3", "right-0 -bottom-4 h-3 w-px",
];

/** Cut marks at the four corners of a card, like the ones on the printed sheet. */
export function CropMarks({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      {children}
      {MARKS.map((mark) => (
        <span key={mark} aria-hidden className={cn("absolute bg-ink/40", mark)} />
      ))}
    </div>
  );
}
