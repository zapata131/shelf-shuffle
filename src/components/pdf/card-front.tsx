import { Image, Path, Svg, Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import { BACK_COLOR, JACK_PATH } from "@/lib/print/back-pattern";
import { CARD } from "@/lib/print/geometry";
import {
  CREDIT_FONT_SIZE, CREDIT_GAP_MM, CREDIT_ICON_GAP_MM, CREDIT_ICON_MM, CREDIT_LINE_HEIGHT,
  DESCRIPTION_FONT_SIZE, DESCRIPTION_LINE_HEIGHT, DESCRIPTION_MAX_LINES, TEXT_INSET_MM,
} from "@/lib/print/prepare";
import type { Artwork, CardSettings, PreparedCard } from "@/lib/print/types";
import { ArtistIcon, DesignerIcon, PlayersIcon, TimeIcon, WeightIcon } from "./icons";

export const mm = (value: number) => (value * 72) / 25.4;

/** The cover stays this far inside the cut line, so a cut that lands slightly off never clips it. */
const COVER_INSET_MM = 2;

const INK = "#1d1929";
const MUTED = "#5b5470";
const FONT = "Montserrat";

interface CardFrontProps {
  card: PreparedCard;
  settings: CardSettings;
  /** The loaded cover and its blurred backdrop, or null to show the plain colour block. */
  artwork: Artwork | null;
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

/** One credit. In a shared row it takes an equal share of the width; on its own row it takes all of it. */
function Credit({ icon, text, shared }: { icon: ReactNode; text: string; shared: boolean }) {
  const share = shared ? { flexGrow: 1, flexShrink: 1, flexBasis: 0 } : {};
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginRight: mm(CREDIT_GAP_MM), ...share }}>
      {icon}
      <Text
        style={{ fontFamily: FONT, fontSize: CREDIT_FONT_SIZE, lineHeight: CREDIT_LINE_HEIGHT / CREDIT_FONT_SIZE, color: MUTED, marginLeft: mm(CREDIT_ICON_GAP_MM), flexGrow: 1, flexShrink: 1, flexBasis: 0, maxLines: 1, textOverflow: "ellipsis" }}
      >
        {text}
      </Text>
    </View>
  );
}

/**
 * The maker's mark: the jack and "La Matatena" on a small white tab in the bottom
 * right corner of the artwork. It lies over the artwork, so it never moves the text.
 * With text below, the tab sits on the text panel. With none, it floats inside the cut line.
 */
function MakerMark({ bleed, onPanel }: { bleed: number; onPanel: boolean }) {
  return (
    <View
      style={{
        position: "absolute",
        right: onPanel ? 0 : mm(bleed + COVER_INSET_MM),
        bottom: onPanel ? 0 : mm(bleed + COVER_INSET_MM),
        height: mm(3.5),
        paddingLeft: mm(1.5),
        paddingRight: onPanel ? mm(TEXT_INSET_MM + bleed) : mm(1.5),
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#ffffff",
        borderTopLeftRadius: mm(1.5),
        borderTopRightRadius: onPanel ? 0 : mm(1.5),
        borderBottomLeftRadius: onPanel ? 0 : mm(1.5),
        borderBottomRightRadius: onPanel ? 0 : mm(1.5),
      }}
    >
      <Svg width={mm(2.2)} height={mm(2.2)} viewBox="0 0 64 64">
        <Path d={JACK_PATH} fill={BACK_COLOR} />
      </Svg>
      <Text style={{ fontFamily: FONT, fontSize: 5.5, lineHeight: 1, color: MUTED, marginLeft: mm(0.8) }}>La Matatena</Text>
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
      {/*
        The whole cover is shown, never cropped. A blurred, enlarged copy of it fills
        the rest of the block and runs into the bleed. With no image, the block is brand purple.
      */}
      <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, backgroundColor: artwork ? "#ffffff" : BACK_COLOR, position: "relative", overflow: "hidden" }}>
        {artwork?.backdrop && (
          // eslint-disable-next-line jsx-a11y/alt-text -- PDF image, not an HTML element
          <Image src={artwork.backdrop} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        {artwork && (
          <View
            style={{
              position: "absolute",
              top: mm(bleed + COVER_INSET_MM),
              left: mm(bleed + COVER_INSET_MM),
              right: mm(bleed + COVER_INSET_MM),
              // With no text below, the block runs to the bottom of the card, bleed included.
              bottom: mm(hasText ? COVER_INSET_MM : bleed + COVER_INSET_MM),
            }}
          >
            {/* eslint-disable-next-line jsx-a11y/alt-text -- PDF image, not an HTML element */}
            <Image src={artwork.image} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </View>
        )}
        <MakerMark bleed={bleed} onPanel={hasText} />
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

          {/* One shared row, or one row each when the names need the full width. */}
          {hasCredits && (
            <View
              style={{
                flexDirection: card.creditsStacked ? "column" : "row",
                alignItems: card.creditsStacked ? "stretch" : "center",
                marginTop: mm(2),
                marginRight: -mm(CREDIT_GAP_MM),
              }}
            >
              {designer !== "" && <Credit icon={<DesignerIcon size={mm(CREDIT_ICON_MM)} color={MUTED} />} text={designer} shared={!card.creditsStacked} />}
              {artist !== "" && <Credit icon={<ArtistIcon size={mm(CREDIT_ICON_MM)} color={MUTED} />} text={artist} shared={!card.creditsStacked} />}
            </View>
          )}
        </View>
      )}
    </View>
  );
}
