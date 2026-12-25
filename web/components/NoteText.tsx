/**
 * @see https://react.dev/reference/react/lazy
 * @see https://react.dev/reference/react/useRef
 */
import { Suspense, lazy, useRef } from "react";
import type { TextPoint } from "@/lib/editor/text-point";
import { loadEditor, loadPreview } from "@/lib/lazy-parts";
import {
  followLink,
  loadPicture,
  openExternal,
  resolveLink,
} from "@/lib/note-links";
import { nameNote } from "@/lib/note-naming";
import type { NoteSession, NoteSnapshot } from "@/lib/note-session";
import { findByLink, titleOf } from "@/lib/paths";
import { isEditing } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";
import type { Contents } from "@/lib/types";

const Editor = lazy(loadEditor);

const Preview = lazy(loadPreview);

/** Properties of the text. */
interface NoteTextProps {
  session: NoteSession;
  snapshot: NoteSnapshot;
  contents: Contents;
}

/** Returns the shortest text of a link to each note. */
function listTargets(contents: Contents, current: string): string[] {
  const paths = contents.notes.map(({ id }) => id);
  return paths
    .filter((path) => path !== current)
    .map((path) =>
      findByLink(paths, titleOf(path)) === path
        ? titleOf(path)
        : path.replace(/\.md$/i, ""),
    );
}

/** Text of the open note in the editor or for reading. A click on the text for reading opens the editor at the same place. */
export function NoteText({ session, snapshot, contents }: NoteTextProps) {
  const texts = useTexts();
  const { path, draft, revision } = snapshot;
  const pointRef = useRef<TextPoint | null>(null);
  if (!useStore(isEditing)) {
    return (
      <Suspense>
        <Preview
          path={path}
          text={draft}
          contents={contents}
          onEdit={(point) => {
            pointRef.current = point;
            isEditing.set(true);
          }}
        />
      </Suspense>
    );
  }
  return (
    <Suspense>
      <Editor
        key={revision}
        initialText={draft}
        label={titleOf(path)}
        hint={texts.placeholder}
        takesFocus={revision === 0}
        titles={listTargets(contents, path)}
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
        onTakePoint={() => {
          const point = pointRef.current;
          pointRef.current = null;
          return point;
        }}
        onChange={(text) => session.edit(text)}
        onLeaveLine={() => nameNote(session)}
      />
    </Suspense>
  );
}
