import { Keys } from "@/components/Keys";
import { HINT } from "@/lib/styles";

/** Shortcut at the end of a menu item. */
export function MenuKeys({ children }: { children: string }) {
  return <Keys className={`ml-auto ${HINT}`}>{children}</Keys>;
}
