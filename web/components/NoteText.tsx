/**
 * @see https://nextjs.org/docs/app/guides/lazy-loading
 */
import dynamic from "next/dynamic";
import { loadEditor, loadPreview } from "@/lib/lazy-parts";
import { nameNote } from "@/lib/note-naming";
import type { NoteSession, NoteSnapshot } from "@/lib/note-session";
import { findByLink, titleOf } from "@/lib/paths";
import { isEditing } from "@/lib/state";
import { useStore } from "@/lib/store";
import { useTexts } from "@/lib/texts";
import type { Contents } from "@/lib/types";

const Editor = dynamic(loadEditor, { ssr: false });

const Preview = dynamic(loadPreview, { ssr: false });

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

/** Text of the open note in the editor or for reading. */
export function NoteText({ session, snapshot, contents }: NoteTextProps) {
  const texts = useTexts();
  const { path, draft, revision } = snapshot;
  if (!useStore(isEditing)) {
    return <Preview path={path} text={draft} contents={contents} />;
  }
  return (
    <Editor
      key={revision}
      initialText={draft}
      label={titleOf(path)}
      hint={texts.placeholder}
      takesFocus={revision === 0}
      titles={listTargets(contents, path)}
      onChange={(text) => session.edit(text)}
      onLeaveLine={() => nameNote(session)}
    />
  );
}
