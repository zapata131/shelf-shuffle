import { Circle, Path, Svg } from "@react-pdf/renderer";

/**
 * Outline icons for the card. The shapes are the lucide icons the old card used
 * (Users, Clock, Brain, PencilRuler, Palette), redrawn with the PDF library's SVG primitives.
 */

interface IconProps {
  /** Width and height in points. */
  size: number;
  color: string;
}

type Shape = { d: string } | { cx: number; cy: number; r: number };

function Icon({ size, color, shapes }: IconProps & { shapes: Shape[] }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {shapes.map((shape, i) =>
        "d" in shape ? (
          <Path key={i} d={shape.d} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ) : (
          <Circle key={i} cx={shape.cx} cy={shape.cy} r={shape.r} stroke={color} strokeWidth={2} fill="none" />
        ),
      )}
    </Svg>
  );
}

const PLAYERS: Shape[] = [
  { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" },
  { d: "M16 3.128a4 4 0 0 1 0 7.744" },
  { d: "M22 21v-2a4 4 0 0 0-3-3.87" },
  { cx: 9, cy: 7, r: 4 },
];
const TIME: Shape[] = [{ cx: 12, cy: 12, r: 10 }, { d: "M12 6v6l4 2" }];
// Brain: BGG weight is how complex the game is.
const WEIGHT: Shape[] = [
  { d: "M12 18V5" },
  { d: "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4" },
  { d: "M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5" },
  { d: "M17.997 5.125a4 4 0 0 1 2.526 5.77" },
  { d: "M18 18a4 4 0 0 0 2-7.464" },
  { d: "M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517" },
  { d: "M6 18a4 4 0 0 1-2-7.464" },
  { d: "M6.003 5.125a4 4 0 0 0-2.526 5.77" },
];
// PencilRuler.
const DESIGNER: Shape[] = [
  { d: "M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13" },
  { d: "m8 6 2-2" },
  { d: "m18 16 2-2" },
  { d: "m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17" },
  { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" },
  { d: "m15 5 4 4" },
];
// Palette. The four paint dots are tiny circles; the stroke makes them solid.
const ARTIST: Shape[] = [
  { d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" },
  { cx: 13.5, cy: 6.5, r: 0.5 },
  { cx: 17.5, cy: 10.5, r: 0.5 },
  { cx: 6.5, cy: 12.5, r: 0.5 },
  { cx: 8.5, cy: 7.5, r: 0.5 },
];

export const PlayersIcon = (props: IconProps) => <Icon {...props} shapes={PLAYERS} />;
export const TimeIcon = (props: IconProps) => <Icon {...props} shapes={TIME} />;
export const WeightIcon = (props: IconProps) => <Icon {...props} shapes={WEIGHT} />;
export const DesignerIcon = (props: IconProps) => <Icon {...props} shapes={DESIGNER} />;
export const ArtistIcon = (props: IconProps) => <Icon {...props} shapes={ARTIST} />;
