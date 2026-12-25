/**
 * @see https://react.dev/reference/react/lazy
 */
import { Suspense, lazy } from "react";
import { loadEditor } from "@/lib/lazy-parts";
import {
  followLink,
  loadPicture,
  openExternal,
  resolveLink,
} from "@/lib/note-links";
import { nameNote } from "@/lib/note-naming";
import type { NoteSession, NoteSnapshot } from "@/lib/note-session";
import { listShortLinks, titleOf } from "@/lib/paths";
import { isEditing } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";
import type { Contents } from "@/lib/types";

const Editor = lazy(loadEditor);

/** Properties of the text. */
interface NoteTextProps {
  session: NoteSession;
  snapshot: NoteSnapshot;
  contents: Contents;
}

/** Text of the open note. */
export function NoteText({ session, snapshot, contents }: NoteTextProps) {
  const texts = useTexts();
  const isWriting = useStore(isEditing);
  const { path, draft, revision } = snapshot;
  return (
    <Suspense>
      <Editor
        text={draft}
        revision={revision}
        label={titleOf(path)}
        hint={texts.placeholder}
        isReading={!isWriting}
        takesFocus={isWriting && revision === 0 && draft === ""}
        listTitles={() =>
          listShortLinks(
            contents.notes.map(({ id }) => id),
            path,
          )
        }
        tableActions={texts.tableActions}
        isMissing={(source) =>
          resolveLink(source, path, contents)?.kind === "missing"
        }
        openLink={(source) => {
          const destination = resolveLink(source, path, contents);
          if (destination?.kind === "external") {
            openExternal(destination.address);
          } else if (destination) {
            followLink(destination, path);
          }
        }}
        loadPicture={(source) => loadPicture(source, path, contents)}
        onChange={(text) => session.edit(text)}
        onLeaveLine={() => nameNote(session)}
      />
    </Suspense>
  );
}
