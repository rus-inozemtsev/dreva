"use client";

import { useEffect } from "react";
import { INSTALL_STEPS } from "@/lib/element-ids";
import { installWay, promptInstall, watchInstall } from "@/lib/install";
import { useStore } from "@/lib/store";
import { showDialog } from "@/lib/show-dialog";

/** Menu item that installs the app or shows how to do it. It is hidden if the browser cannot install apps. */
export function InstallButton({ label }: { label: string }) {
  const way = useStore(installWay);

  useEffect(watchInstall, []);

  if (!way) {
    return null;
  }
  const install = () => {
    if (way === "prompt") {
      void promptInstall();
      return;
    }
    const dialog = document.getElementById(
      INSTALL_STEPS[way],
    ) as HTMLDialogElement;
    showDialog(dialog);
  };
  return (
    <button type="button" onClick={install} className="ui-menu-item">
      {label}
    </button>
  );
}
