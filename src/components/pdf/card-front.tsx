import { Image, Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import { BACK_COLOR } from "@/lib/print/back-pattern";
import { CARD } from "@/lib/print/geometry";
import { DESCRIPTION_FONT_SIZE, DESCRIPTION_LINE_HEIGHT, DESCRIPTION_MAX_LINES, TEXT_INSET_MM } from "@/lib/print/prepare";
import type { CardSettings, PreparedCard } from "@/lib/print/types";
import { ArtistIcon, DesignerIcon, PlayersIcon, TimeIcon, WeightIcon } from "./icons";

export const mm = (value: number) => (value * 72) / 25.4;

const INK = "#1d1929";
const MUTED = "#5b5470";
const FONT = "Montserrat";

interface CardFrontProps {
  card: PreparedCard;
  settings: CardSettings;
  /** A source the PDF library can load, or null to show the plain colour block. */
  artwork: string | null;
  /** Millimetres of artwork past the cut line. 0 draws the card at cut size. */
  bleed: number;
  /** Top-left corner of the bleed rectangle on the page, in millimetres. */
  x: number;
  y: number;
}

function Stat({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginRight: mm(4) }}>
      {icon}
      <Text style={{ fontFamily: FONT, fontSize: 8, lineHeight: 1, color: MUTED, marginLeft: mm(1) }}>{text}</Text>
    </View>
  );
}

function Credit({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", flexGrow: 1, flexShrink: 1, flexBasis: 0, marginRight: mm(2) }}>
      {icon}
      <Text
        style={{ fontFamily: FONT, fontSize: 7, lineHeight: 9 / 7, color: MUTED, marginLeft: mm(1), flexGrow: 1, flexShrink: 1, flexBasis: 0, maxLines: 1, textOverflow: "ellipsis" }}
      >
        {text}
      </Text>
    </View>
  );
}

/**
 * One card front. A flex column: the artwork takes the height the text leaves.
 * Each visible block brings its own gap, so a hidden block leaves no hole.
 */
export function CardFront({ card, settings, artwork, bleed, x, y }: CardFrontProps) {
  const title = settings.showTitle ? card.title : "";
  const description = settings.showDescription ? card.description : "";
  const designer = settings.showDesigner ? card.designer : "";
  const artist = settings.showArtist ? card.artist : "";
  const weight = settings.showWeight && card.weight > 0 ? `${card.weight.toFixed(1)} / 5` : "";
  const hasStats = Boolean(card.players || card.time || weight);
  const hasCredits = Boolean(designer || artist);
  const hasText = Boolean(title || description || hasStats || hasCredits);

  return (
    <View
      style={{
        position: "absolute",
        left: mm(x),
        top: mm(y),
        width: mm(CARD.w + 2 * bleed),
        height: mm(CARD.h + 2 * bleed),
        backgroundColor: "#ffffff",
        overflow: "hidden",
        flexDirection: "column",
      }}
    >
      {/* Brand purple when there is no image. White behind an image, so transparent artwork stays clean. */}
      <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, backgroundColor: artwork ? "#ffffff" : BACK_COLOR, position: "relative", overflow: "hidden" }}>
        {artwork && (
          // eslint-disable-next-line jsx-a11y/alt-text -- PDF image, not an HTML element
          <Image
            src={artwork}
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }}
          />
        )}
      </View>

      {hasText && (
        <View style={{ paddingHorizontal: mm(TEXT_INSET_MM + bleed), paddingBottom: mm(TEXT_INSET_MM + bleed) }}>
          {title !== "" && (
            <Text style={{ fontFamily: FONT, fontWeight: 700, fontSize: 11, lineHeight: 12.5 / 11, color: INK, marginTop: mm(2.5), maxLines: 2, textOverflow: "ellipsis" }}>
              {title}
            </Text>
          )}

          {hasStats && (
            <View style={{ flexDirection: "row", alignItems: "center", height: mm(4.5), marginTop: mm(title ? 1.5 : 2.5) }}>
              {card.players !== "" && <Stat icon={<PlayersIcon size={mm(3)} color={MUTED} />} text={card.players} />}
              {card.time !== "" && <Stat icon={<TimeIcon size={mm(3)} color={MUTED} />} text={card.time} />}
              {weight !== "" && <Stat icon={<WeightIcon size={mm(3)} color={MUTED} />} text={weight} />}
            </View>
          )}

          {description !== "" && (
            <Text
              style={{
                fontFamily: FONT,
                fontSize: DESCRIPTION_FONT_SIZE,
                lineHeight: DESCRIPTION_LINE_HEIGHT / DESCRIPTION_FONT_SIZE,
                color: INK,
                marginTop: mm(2),
                maxLines: DESCRIPTION_MAX_LINES,
                textOverflow: "ellipsis",
              }}
            >
              {description}
            </Text>
          )}

          {hasCredits && (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: mm(2), marginRight: -mm(2) }}>
              {designer !== "" && <Credit icon={<DesignerIcon size={mm(2.5)} color={MUTED} />} text={designer} />}
              {artist !== "" && <Credit icon={<ArtistIcon size={mm(2.5)} color={MUTED} />} text={artist} />}
            </View>
          )}
        </View>
      )}
    </View>
  );
}
