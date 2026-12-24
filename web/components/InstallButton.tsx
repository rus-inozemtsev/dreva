"use client";

import { useEffect } from "react";
import { INSTALL_STEPS } from "@/lib/element-ids";
import { installWay, promptInstall, watchInstall } from "@/lib/install";
import { useStore } from "@/lib/store";
import { MENU_ITEM } from "@/lib/styles";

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
    dialog.showModal();
  };
  return (
    <button type="button" onClick={install} className={MENU_ITEM}>
      {label}
    </button>
  );
}
