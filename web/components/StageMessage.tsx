import { deleteData, switchAccount } from "@/lib/erase";
import { browserPlace, requestAccess } from "@/lib/places";
import { switchPlace } from "@/lib/start";
import { openPlace, type Stage } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";
import { run } from "@/lib/workspace";

/** Properties of the message. */
interface StageMessageProps {
  stage: Exclude<Stage, "loading" | "ready">;
}

/** Message about a storage that cannot be opened, with the ways to continue. */
export function StageMessage({ stage }: StageMessageProps) {
  const texts = useTexts();
  const place = useStore(openPlace);

  const allow = async () => {
    if (place && (await requestAccess(place))) {
      await switchPlace(place);
    }
  };

  const { title, text, actions } = {
    locked: {
      title: texts.allowTitle,
      text: `${texts.allowText} ${place?.handle?.name ?? ""}`,
      actions: [
        [texts.allow, allow],
        [texts.browserNotes, async () => switchPlace(await browserPlace())],
      ],
    },
    foreign: {
      title: texts.otherTitle,
      text: texts.otherText,
      actions: [
        [texts.otherSignIn, switchAccount],
        [texts.otherDelete, deleteData],
      ],
    },
    unsupported: { title: "", text: texts.unsupportedStorage, actions: [] },
  }[stage] as {
    title: string;
    text: string;
    actions: [string, () => Promise<unknown>][];
  };

  return (
    <div className="my-auto flex max-w-md flex-col items-start gap-3 py-12 text-base">
      {title && <h1 className="text-xl">{title}</h1>}
      <p className="wrap-anywhere">{text}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map(([label, action], index) => (
          <button
            key={label}
            type="button"
            onClick={() => void run(action)}
            className={
              index === 0
                ? "ui-button ui-button-primary"
                : "ui-button ui-button-quiet"
            }
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
