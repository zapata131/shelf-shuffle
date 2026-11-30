import { Circle, G, Path, Svg, View } from "@react-pdf/renderer";
import {
  BACK_COLOR, BACK_JACKS, JACK_BOX, JACK_PATH, JACK_SPAN,
  LINE_COLOR, LINE_DOTS, LINE_JACKS, LINE_JACK_PATHS, LINE_WIDTH,
} from "@/lib/print/back-pattern";
import { CARD } from "@/lib/print/geometry";
import { mm } from "./card-front";

interface CardBackProps {
  style: "color" | "line";
  /** Millimetres of pattern past the cut line. */
  bleed: number;
  /** Top-left corner of the bleed rectangle on the page, in millimetres. */
  x: number;
  y: number;
}

const place = (j: { x: number; y: number; size: number; angle: number }) =>
  `translate(${j.x} ${j.y}) rotate(${j.angle}) scale(${j.size / JACK_SPAN}) translate(${-JACK_BOX / 2} ${-JACK_BOX / 2})`;

/**
 * One card back, drawn as vector paths so it prints sharp.
 * "color" is filled jacks on brand purple. "line" is black on white: outlined jacks,
 * a few small solid ones, and bouncing balls with dotted trails.
 * The pattern is larger than the bleed rectangle; the wrapping view clips it.
 */
export function CardBack({ style, bleed, x, y }: CardBackProps) {
  const w = CARD.w + 2 * bleed;
  const h = CARD.h + 2 * bleed;
  return (
    <View
      style={{
        position: "absolute", left: mm(x), top: mm(y), width: mm(w), height: mm(h),
        overflow: "hidden", backgroundColor: style === "color" ? BACK_COLOR : "#ffffff",
      }}
    >
      <Svg width={mm(w)} height={mm(h)} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`}>
        {style === "color"
          ? BACK_JACKS.map((jack, i) => (
              <G key={i} transform={place(jack)}>
                <Path d={JACK_PATH} fill={jack.color} />
              </G>
            ))
          : LINE_JACKS.map((jack, i) => (
              <G key={i} transform={place(jack)}>
                <Path
                  d={LINE_JACK_PATHS[jack.variant]}
                  fill={jack.filled ? LINE_COLOR : "none"}
                  stroke={LINE_COLOR}
                  // The stroke is scaled with the jack, so divide to keep every outline the same weight.
                  strokeWidth={LINE_WIDTH / (jack.size / JACK_SPAN)}
                  strokeLinejoin="round"
                />
              </G>
            ))}
        {style === "line" &&
          LINE_DOTS.map((dot, i) =>
            dot.filled ? (
              <Circle key={`d${i}`} cx={dot.x} cy={dot.y} r={dot.r} fill={LINE_COLOR} />
            ) : (
              <Circle key={`d${i}`} cx={dot.x} cy={dot.y} r={dot.r} fill="none" stroke={LINE_COLOR} strokeWidth={LINE_WIDTH} />
            ),
          )}
      </Svg>
    </View>
  );
}
