import { Document, Line as SvgLine, Page, Svg, Text, View } from "@react-pdf/renderer";
import { BACK_COLOR } from "@/lib/print/back-pattern";
import { BLEED, CARDS_PER_SHEET, chunk, layoutSheet, type SheetLayout } from "@/lib/print/geometry";
import type { ArtworkMap, BackStyle, CardSettings, PaperId, PreparedCard } from "@/lib/print/types";
import { CardBack } from "./card-back";
import { CardFront, mm } from "./card-front";

interface DeckDocumentProps {
  cards: PreparedCard[];
  artwork: ArtworkMap;
  paper: PaperId;
  settings: CardSettings;
  backStyle: BackStyle;
  /** Test aid: draw each card as a magenta rectangle at cut size and nothing else. */
  debugBoxes?: boolean;
}

const PT_TO_MM = 25.4 / 72;

function DebugBox({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <View style={{ position: "absolute", left: mm(x), top: mm(y), width: mm(w), height: mm(h), backgroundColor: "#ff00ff" }} />;
}

/** Cut marks and the calibration ruler, drawn over the cards. One SVG in millimetre units. */
function SheetMarks({ layout }: { layout: SheetLayout }) {
  const { paper, cutMarks, ruler } = layout;
  const ticks = Array.from({ length: Math.round(ruler.length / ruler.tickSpacing) + 1 }, (_, i) => ruler.x + i * ruler.tickSpacing);
  return (
    <>
      <Svg style={{ position: "absolute", left: 0, top: 0 }} width={mm(paper.w)} height={mm(paper.h)} viewBox={`0 0 ${paper.w} ${paper.h}`}>
        {/* White under black keeps a mark visible over dark artwork. */}
        {cutMarks.map((m, i) => (
          <SvgLine key={`w${i}`} x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} stroke="#ffffff" strokeWidth={0.9 * PT_TO_MM} />
        ))}
        {cutMarks.map((m, i) => (
          <SvgLine key={`b${i}`} x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} stroke="#000000" strokeWidth={0.3 * PT_TO_MM} />
        ))}
        <SvgLine x1={ruler.x} y1={ruler.y} x2={ruler.x + ruler.length} y2={ruler.y} stroke="#000000" strokeWidth={0.3 * PT_TO_MM} />
        {ticks.map((x, i) => (
          <SvgLine key={`t${i}`} x1={x} y1={ruler.y - ruler.tickHeight} x2={x} y2={ruler.y} stroke="#000000" strokeWidth={0.3 * PT_TO_MM} />
        ))}
      </Svg>
      {/* The bottom of the text sits on the ruler line. */}
      <Text
        style={{ position: "absolute", left: mm(ruler.labelX), top: mm(ruler.labelY) - 7, fontFamily: "Montserrat", fontSize: 7, lineHeight: 1, color: "#000000" }}
      >
        {ruler.label}
      </Text>
    </>
  );
}

/**
 * The whole file: for every eight cards, a sheet of fronts, then a sheet of backs.
 * A back sheet always has all eight backs, so it lines up whichever edge the printer flips on.
 */
export function DeckDocument({ cards, artwork, paper, settings, backStyle, debugBoxes = false }: DeckDocumentProps) {
  const layout = layoutSheet(paper);
  const size: [number, number] = [mm(layout.paper.w), mm(layout.paper.h)];
  const field = layout.backField;

  return (
    <Document title="Shelf Shuffler" creator="Shelf Shuffler">
      {chunk(cards, CARDS_PER_SHEET).flatMap((sheet, sheetIndex) => {
        const pages = [
          <Page key={`front-${sheetIndex}`} size={size}>
            {sheet.map((card, i) => {
              const slot = layout.cards[i];
              return debugBoxes ? (
                <DebugBox key={card.id} {...slot} />
              ) : (
                <CardFront
                  key={card.id}
                  card={card}
                  settings={settings}
                  artwork={card.imageUrl ? artwork.get(card.imageUrl) ?? null : null}
                  bleed={BLEED}
                  x={slot.x - BLEED}
                  y={slot.y - BLEED}
                />
              );
            })}
            {!debugBoxes && <SheetMarks layout={layout} />}
          </Page>,
        ];
        if (backStyle !== "none") {
          pages.push(
            <Page key={`back-${sheetIndex}`} size={size}>
              {!debugBoxes && backStyle === "color" && (
                <View style={{ position: "absolute", left: mm(field.x), top: mm(field.y), width: mm(field.w), height: mm(field.h), backgroundColor: BACK_COLOR }} />
              )}
              {layout.cards.map((slot, i) =>
                debugBoxes ? (
                  <DebugBox key={i} {...slot} />
                ) : (
                  <CardBack key={i} style={backStyle} bleed={BLEED} x={slot.x - BLEED} y={slot.y - BLEED} />
                ),
              )}
            </Page>,
          );
        }
        return pages;
      })}
    </Document>
  );
}
