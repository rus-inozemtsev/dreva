"use client";

import { openPlace } from "@/lib/places";
import { useStore } from "@/lib/store";

/** Name of the opened folder, or the given name of the storage of the browser. */
export function PlaceName({ browserName }: { browserName: string }) {
  return useStore(openPlace)?.handle?.name ?? browserName;
}
