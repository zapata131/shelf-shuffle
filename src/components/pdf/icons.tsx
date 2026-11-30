import { Circle, Path, Svg } from "@react-pdf/renderer";

/**
 * Outline icons for the card. The shapes are the lucide icons the old card used
 * (Users, Clock, Scale, User, SwatchBook), redrawn with the PDF library's SVG primitives.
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
const WEIGHT: Shape[] = [
  { d: "M12 3v18" },
  { d: "m19 8 3 8a5 5 0 0 1-6 0zV7" },
  { d: "M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1" },
  { d: "m5 8 3 8a5 5 0 0 1-6 0zV7" },
  { d: "M7 21h10" },
];
const DESIGNER: Shape[] = [{ d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }, { cx: 12, cy: 7, r: 4 }];
const ARTIST: Shape[] = [
  { d: "M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z" },
  { d: "M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7" },
  { d: "M 7 17h.01" },
  { d: "m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8" },
];

export const PlayersIcon = (props: IconProps) => <Icon {...props} shapes={PLAYERS} />;
export const TimeIcon = (props: IconProps) => <Icon {...props} shapes={TIME} />;
export const WeightIcon = (props: IconProps) => <Icon {...props} shapes={WEIGHT} />;
export const DesignerIcon = (props: IconProps) => <Icon {...props} shapes={DESIGNER} />;
export const ArtistIcon = (props: IconProps) => <Icon {...props} shapes={ARTIST} />;
