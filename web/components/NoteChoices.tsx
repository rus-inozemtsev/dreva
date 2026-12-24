import type { NoteSnapshot, Resolution } from "@/lib/note-session";
import { LINK_BUTTON } from "@/lib/styles";
import { useTexts } from "@/lib/texts";

/** Properties of the message. */
interface NoteChoicesProps {
  state: NoteSnapshot["state"];
  onResolve: (resolution: Resolution) => void;
}

/** Message about a note that waits for a decision of the user: it was changed or deleted elsewhere. */
export function NoteChoices({ state, onResolve }: NoteChoicesProps) {
  const texts = useTexts();
  if (state !== "conflict" && state !== "missing") {
    return null;
  }
  const answers: [Resolution, string][] =
    state === "conflict"
      ? [
          ["both", texts.keepBoth],
          ["mine", texts.keepMine],
          ["other", texts.takeOther],
        ]
      : [["mine", texts.restoreFile]];
  return (
    <div
      role="alert"
      className="flex flex-wrap items-baseline gap-x-5 gap-y-2 rounded-panel border border-danger/40 p-4 text-base"
    >
      <p className="w-full">
        {state === "conflict" ? texts.changedElsewhere : texts.fileGone}
      </p>
      {answers.map(([resolution, label]) => (
        <button
          key={resolution}
          type="button"
          onClick={() => onResolve(resolution)}
          className={LINK_BUTTON}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
