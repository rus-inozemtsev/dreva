"use client";

import type { ReactNode } from "react";
import type { AppMessages } from "@/lib/app-messages";
import { TextsContext } from "@/lib/texts";

/** Properties of the provider. */
interface TextsProviderProps {
  texts: AppMessages;
  children: ReactNode;
}

/** Gives the texts of one language to the parts that change in the browser. */
export function TextsProvider({ texts, children }: TextsProviderProps) {
  return <TextsContext value={texts}>{children}</TextsContext>;
}
