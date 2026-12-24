/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path
 */
import { CROSSES, ORNAMENT_HEIGHT, ORNAMENT_WIDTH } from "@/lib/ornament";

/** Decorative mark "Dreva": a tree of cross-stitches. */
export function Tree({ className }: { className: string }) {
  return (
    <svg
      viewBox={`-0.7 -0.7 ${ORNAMENT_WIDTH + 0.4} ${ORNAMENT_HEIGHT + 0.4}`}
      className={`fill-none stroke-current ${className}`}
      strokeWidth={0.29}
      strokeLinecap="round"
      aria-hidden
    >
      {CROSSES.map(({ x, y }) => (
        <path
          key={`${x} ${y}`}
          d={`M${x - 0.32} ${y - 0.32}l.64 .64m0-.64l-.64 .64`}
        />
      ))}
    </svg>
  );
}
