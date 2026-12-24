import { drawCross } from "@/lib/cross-stitch";

/** Letter of the leaves in the pattern of the tree. */
export const LEAF = "a";

/** Letter of the trunk. */
const TRUNK = "d";

/** Letters of the parts from which leaves grow. */
const WOOD = "bcd";

/** Time during which new leaves appear, in milliseconds. */
const GROWTH_TIME = 3600;

/** Time before the first leaf, in milliseconds. */
const PAUSE = 350;

/** Largest deviation of a leaf from its turn, in milliseconds. */
const JITTER = 1200;

/** Cell of a pattern. */
interface Cell {
  x: number;
  y: number;
}

/** Leaf of adjacent crosses. */
export interface Leaf {
  /** Path of the crosses. */
  path: string;
  /** Cell by which the leaf holds on to the branch. */
  stem: Cell;
  /** Time before the leaf appears, in milliseconds. */
  delay: number;
}

/** Returns the cell and the adjacent cells that exist in the pattern. */
function around(rows: string[], { x, y }: Cell): Cell[] {
  return [-1, 0, 1].flatMap((dy) =>
    [-1, 0, 1]
      .map((dx) => ({ x: x + dx, y: y + dy }))
      .filter((cell) => rows[cell.y]?.[cell.x] !== undefined),
  );
}

/** Returns a number from 0 to 1 that depends only on the cell. */
function scatter({ x, y }: Cell): number {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * Measures the way from the trunk to each cell along the branches.
 *
 * - starts from all cells of the trunk
 * - visits the adjacent cells of the wood and of the leaves
 */
function measureWays(rows: string[]): Map<string, number> {
  const queue: Cell[] = rows.flatMap((row, y) =>
    [...row].flatMap((mark, x) => (mark === TRUNK ? [{ x, y }] : [])),
  );
  const ways = new Map(queue.map(({ x, y }) => [`${x} ${y}`, 0]));
  for (const cell of queue) {
    const way = ways.get(`${cell.x} ${cell.y}`) ?? 0;
    for (const next of around(rows, cell)) {
      const key = `${next.x} ${next.y}`;
      const isPassable = (WOOD + LEAF).includes(rows[next.y][next.x]);
      if (isPassable && !ways.has(key)) {
        ways.set(key, way + 1);
        queue.push(next);
      }
    }
  }
  return ways;
}

/**
 * Finds the leaves of a tree.
 *
 * - joins adjacent crosses into leaves
 * - gives earlier turns to the leaves that are closer to the trunk along the branches
 * - moves each turn a little, so that the leaves appear unevenly
 */
export function findLeaves(rows: string[]): Leaf[] {
  const ways = measureWays(rows);
  const wayTo = ({ x, y }: Cell) => ways.get(`${x} ${y}`) ?? Infinity;
  const visited = new Set<string>();
  const leaves: { cells: Cell[]; stem: Cell }[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((mark, x) => {
      if (mark !== LEAF || visited.has(`${x} ${y}`)) {
        return;
      }
      const cells: Cell[] = [{ x, y }];
      visited.add(`${x} ${y}`);
      for (const cell of cells) {
        for (const next of around(rows, cell)) {
          const key = `${next.x} ${next.y}`;
          if (rows[next.y][next.x] === LEAF && !visited.has(key)) {
            visited.add(key);
            cells.push(next);
          }
        }
      }
      const stem = cells.reduce((a, b) => (wayTo(b) < wayTo(a) ? b : a));
      leaves.push({ cells, stem });
    }),
  );
  const known = leaves.map(({ stem }) => wayTo(stem)).filter(Number.isFinite);
  const [nearest, farthest] = [Math.min(...known), Math.max(...known)];
  return leaves.map(({ cells, stem }) => {
    const way = Math.min(wayTo(stem), farthest);
    const turn = (way - nearest) / (farthest - nearest);
    return {
      path: cells.map(({ x, y }) => drawCross(x, y)).join(""),
      stem,
      delay: Math.round(PAUSE + turn * GROWTH_TIME + scatter(stem) * JITTER),
    };
  });
}
