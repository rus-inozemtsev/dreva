"use client";

import type { ComponentProps } from "react";
import { type Action, runAction } from "@/lib/actions";

/** Properties of the button. */
interface ActionButtonProps extends Omit<
  ComponentProps<"button">,
  "type" | "onClick"
> {
  action: Action;
}

/** Button that runs one of the common actions of the working part. */
export function ActionButton({ action, ...props }: ActionButtonProps) {
  return <button type="button" onClick={() => runAction(action)} {...props} />;
}
