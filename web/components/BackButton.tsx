"use client";

import { Icon } from "@/components/Icon";
import { runAction } from "@/lib/actions";
import { openFile } from "@/lib/state";
import { useStore } from "@/lib/store";

/** Button that returns from the open file to the list on a narrow screen. */
export function BackButton({ label }: { label: string }) {
  return (
    useStore(openFile) && (
      <button
        type="button"
        onClick={() => runAction("showList")}
        aria-label={label}
        title={label}
        className="ui-button ui-button-quiet ui-button-icon text-foreground md:hidden"
      >
        <Icon name="back" />
      </button>
    )
  );
}
