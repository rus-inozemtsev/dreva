/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/transform-origin
 */
import { drawRow } from "@/lib/cross-stitch";
import { LEAF, type Leaf } from "@/lib/leaves";
import { SCENE_COLORS } from "@/lib/scene";

/** Properties of the picture. */
interface SceneProps {
  /** Pattern of the picture. */
  rows: string[];
  className: string;
  /** Description for screen readers. Without it the picture is decorative. */
  label?: string;
  /** Leaves that appear one after another. The pattern shows everything else at once. */
  leaves?: Leaf[];
}

/** Large picture made of cross-stitches. */
export function Scene({ rows, className, label, leaves }: SceneProps) {
  const colors = SCENE_COLORS.filter(({ mark }) => !leaves || mark !== LEAF);
  const leafColor = SCENE_COLORS.find(({ mark }) => mark === LEAF);
  return (
    <svg
      viewBox={`-0.5 -0.5 ${rows[0].length} ${rows.length}`}
      className={`fill-none ${className}`}
      strokeLinecap="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {colors
        .filter(({ mark }) => rows.some((row) => row.includes(mark)))
        .map(({ mark, className, width }) => (
          <path
            key={mark}
            d={rows.map((row, y) => drawRow(row, y, mark)).join("")}
            className={className}
            strokeWidth={width}
          />
        ))}
      {leaves && (
        <g className={leafColor?.className} strokeWidth={leafColor?.width}>
          {leaves.map(({ path, stem, delay }) => (
            <path
              key={path}
              d={path}
              className="animate-grow"
              style={{
                animationDelay: `${delay}ms`,
                transformOrigin: `${stem.x}px ${stem.y}px`,
              }}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
