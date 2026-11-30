/** Returns the width of the text in points at the given font size. */
export type Measure = (text: string, fontSizePt: number) => number;

export interface FitOptions {
  measure: Measure;
  widthPt: number;
  fontSizePt: number;
  maxLines: number;
}

const ELLIPSIS = "…";

// A period after one of these, or after a single capital letter, does not end a sentence.
const ABBREVIATION = /(?:\b(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|vs|etc|No|Vol|Inc|Ltd|Co|e\.g|i\.e)|\b[A-Z])\.$/;

/** Splits text into sentences. Text with no sentence end is one sentence. */
export function splitSentences(text: string): string[] {
  const out: string[] = [];
  const terminator = /[.!?]+["')\]”’]*(?=\s+|$)/g;
  let start = 0;
  let match: RegExpExecArray | null;
  while ((match = terminator.exec(text))) {
    const end = match.index + match[0].length;
    if (match[0].startsWith("...")) continue;
    if (match[0].startsWith(".") && ABBREVIATION.test(text.slice(start, match.index + 1))) continue;
    const sentence = text.slice(start, end).trim();
    if (sentence) out.push(sentence);
    start = end;
  }
  const rest = text.slice(start).trim();
  if (rest) out.push(rest);
  return out;
}

/** Counts lines by greedy word wrap. A word wider than the line takes its own line. */
export function countLines(text: string, { measure, widthPt, fontSizePt }: Omit<FitOptions, "maxLines">): number {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;
  let lines = 1;
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (!line || measure(next, fontSizePt) <= widthPt) {
      line = next;
    } else {
      lines++;
      line = word;
    }
  }
  return lines;
}

/**
 * Shortens a description to whole sentences that fit in `maxLines`.
 * If the first sentence alone does not fit, cuts it at a word and adds an ellipsis.
 */
export function fitDescription(text: string, options: FitOptions): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const sentences = splitSentences(clean);

  let fitted = "";
  for (const sentence of sentences) {
    const next = fitted ? `${fitted} ${sentence}` : sentence;
    if (countLines(next, options) > options.maxLines) break;
    fitted = next;
  }
  if (fitted) return fitted;

  const words = sentences[0].split(" ");
  while (words.length > 1 && countLines(words.join(" ") + ELLIPSIS, options) > options.maxLines) {
    words.pop();
  }
  return words.join(" ").replace(/[\s,;:.!?—–-]+$/, "") + ELLIPSIS;
}
