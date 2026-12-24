/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/g
 */
import { drawRow, THREAD_WIDTH } from "@/lib/cross-stitch";
import { SCENE_COLORS } from "@/lib/scene";

/** Delay between the appearance of adjacent rows, in milliseconds. */
const ROW_DELAY = 14;

/** Properties of the picture. */
interface SceneProps {
  /** Pattern of the picture. */
  rows: string[];
  className: string;
  /** Description for screen readers. Without it the picture is decorative. */
  label?: string;
  isAnimated?: boolean;
}

/** Large picture made of cross-stitches. The rows of an animated picture appear from the bottom to the top. */
export function Scene({ rows, className, label, isAnimated }: SceneProps) {
  return (
    <svg
      viewBox={`-0.5 -0.5 ${rows[0].length} ${rows.length}`}
      className={`fill-none ${className}`}
      strokeWidth={THREAD_WIDTH}
      strokeLinecap="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {rows.map((row, y) => (
        <g
          key={`${y} ${row}`}
          className={isAnimated ? "animate-stitch" : undefined}
          style={
            isAnimated
              ? { animationDelay: `${(rows.length - y) * ROW_DELAY}ms` }
              : undefined
          }
        >
          {SCENE_COLORS.filter(({ mark }) => row.includes(mark)).map(
            ({ mark, className }) => (
              <path
                key={mark}
                d={drawRow(row, y, mark)}
                className={className}
              />
            ),
          )}
        </g>
      ))}
    </svg>
  );
}
