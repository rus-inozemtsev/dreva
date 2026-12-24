"use client";

import { Icon } from "@/components/Icon";
import { runAction } from "@/lib/actions";
import { openFile } from "@/lib/state";
import { useStore } from "@/lib/store";
import { TOOL_BUTTON } from "@/lib/styles";

/** Button that returns from the open file to the list on a narrow screen. */
export function BackButton({ label }: { label: string }) {
  return (
    useStore(openFile) && (
      <button
        type="button"
        onClick={() => runAction("showList")}
        className={`-ml-2 text-foreground! md:hidden ${TOOL_BUTTON}`}
      >
        <Icon name="back" />
        {label}
      </button>
    )
  );
}
