/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/toggle_event
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import {
  browserPlace,
  canOpenFolders,
  chooseFolder,
  folderPlaces,
  type Place,
} from "@/lib/places";
import { switchPlace } from "@/lib/start";
import { openPlace } from "@/lib/state";
import { useStore } from "@/lib/store";
import { MENU_ITEM } from "@/lib/styles";
import { run } from "@/lib/workspace";

/** Properties of the list. */
interface PlaceListProps {
  browserName: string;
  /** Name of the button that opens another folder. */
  openLabel: string;
}

/** Places with notes: the storage of the browser and the folders of the computer. It is empty if the browser cannot open folders. */
export function PlaceList({ browserName, openLabel }: PlaceListProps) {
  const [places, setPlaces] = useState<Place[]>([]);
  const current = useStore(openPlace);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canOpenFolders() || !current) {
      return;
    }
    let isCurrent = true;
    Promise.all([browserPlace(), folderPlaces()]).then(
      ([browser, folders]) => {
        if (isCurrent) {
          setPlaces([browser, ...folders]);
        }
      },
      () => undefined,
    );
    return () => {
      isCurrent = false;
    };
  }, [current]);

  if (places.length === 0) {
    return null;
  }

  /** Closes the menu and opens a place. */
  const change = (choose: () => Promise<Place | null>) =>
    run(async () => {
      const place = await choose();
      ref.current?.closest<HTMLElement>("[popover]")?.hidePopover();
      if (place && place.id !== current?.id) {
        await switchPlace(place);
      }
    });

  return (
    <div ref={ref} className="mb-1.5 border-b border-line pb-1.5">
      {places.map((place) => (
        <button
          key={place.id}
          type="button"
          aria-current={place.id === current?.id}
          onClick={() => void change(async () => place)}
          className={`aria-[current=true]:font-semibold ${MENU_ITEM}`}
        >
          <Icon name={place.handle ? "folder" : "browser"} />
          <span className="truncate">{place.handle?.name ?? browserName}</span>
        </button>
      ))}
      <button
        type="button"
        onClick={() => void change(chooseFolder)}
        className={MENU_ITEM}
      >
        <Icon name="plus" />
        {openLabel}
      </button>
    </div>
  );
}
