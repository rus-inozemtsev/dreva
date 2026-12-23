/**
 * @see https://swr.vercel.app/docs/mutation
 */
"use client";

import { useRef, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { AccountMenu } from "@/components/AccountMenu";
import { Brand } from "@/components/Brand";
import { FolderDialog, type FolderValues } from "@/components/FolderDialog";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { NoteTree } from "@/components/NoteTree";
import { NoteView } from "@/components/NoteView";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { StudioLink } from "@/components/StudioLink";
import { ApiError, load, send } from "@/lib/api";
import { allowDrop, type DroppedItem, readDrop } from "@/lib/drag";
import { moveFocus } from "@/lib/list-keys";
import type { Locale } from "@/lib/locales";
import { errorText, messages } from "@/lib/messages";
import { useShortcuts } from "@/lib/shortcuts";
import { FIELD, PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";
import type {
  Account,
  Folder,
  FoundNote,
  Note,
  NoteSummary,
} from "@/lib/types";
import { useDebounced } from "@/lib/use-debounced";
import { openNote, useOpenNote } from "@/lib/use-open-note";
import { findByTitle } from "@/lib/wiki-links";

/** Pause in typing after which the search starts, in milliseconds. */
const SEARCH_DELAY = 250;

/** Properties of the notes page. */
interface WorkspaceProps {
  locale: Locale;
  account: Account;
  initialFolders: Folder[];
  initialNotes: NoteSummary[];
  accountUrl: string;
}

/** Notes of the user: the tree, the search and the open note. */
export function Workspace({
  locale,
  account,
  initialFolders,
  initialNotes,
  accountUrl,
}: WorkspaceProps) {
  const texts = messages[locale].workspace;
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [form, setForm] = useState<{ folder?: Folder } | null>(null);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [isTreeOpen, setIsTreeOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [hasHelp, setHasHelp] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const { mutate } = useSWRConfig();
  const { data: folders = initialFolders } = useSWR<Folder[]>(
    "/api/folders",
    load,
    { fallbackData: initialFolders },
  );
  const { data: notes = initialNotes } = useSWR<NoteSummary[]>(
    "/api/notes",
    load,
    { fallbackData: initialNotes },
  );
  const settledSearch = useDebounced(search.trim(), SEARCH_DELAY);
  const query = search.trim() && settledSearch;
  const { data: found } = useSWR<FoundNote[]>(
    query ? `/api/notes/search?q=${encodeURIComponent(query)}` : null,
    load,
    { keepPreviousData: true },
  );

  const { id: noteId, session, hasFailed } = useOpenNote();
  const folder = folders.find(({ id }) => id === selectedFolder);
  const folderId = folder?.id ?? null;

  /** Loads the folders, the notes and the links again. */
  const refresh = () =>
    mutate((key) => typeof key === "string" && key.startsWith("/api/"));

  /** Opens a note and hides the tree on a small screen. */
  const open = (id: string | null) => {
    setNotice("");
    setIsTreeOpen(false);
    openNote(id);
  };

  /** Runs a change and shows its error. */
  const run = async (change: () => Promise<unknown>) => {
    setNotice("");
    try {
      await change();
    } catch (error) {
      setNotice(errorText(texts, error instanceof ApiError ? error.code : ""));
    }
    await refresh();
  };

  const createNote = (title: string, parentId: string | null) =>
    run(async () => {
      const { data } = await send<Note>("POST", "/api/notes", {
        title,
        folderId: parentId,
      });
      setSearch("");
      setIsEditing(true);
      open(data.id);
    });

  const openTitle = (title: string, parentId: string | null) => {
    const note = findByTitle(notes, title);
    if (note) {
      open(note.id);
    } else {
      void createNote(title, parentId);
    }
  };

  const removeNote = (id: string) => {
    if (window.confirm(texts.deleteNote)) {
      void run(async () => {
        await session?.flush();
        await send("DELETE", `/api/notes/${id}`);
        open(null);
      });
    }
  };

  const saveFolder = async (
    edited: Folder | undefined,
    values: FolderValues,
  ) => {
    if (edited) {
      await send("PATCH", `/api/folders/${edited.id}`, values);
    } else {
      const { data } = await send<Folder>("POST", "/api/folders", values);
      setSelectedFolder(data.id);
    }
    await refresh();
  };

  const removeFolder = (removed: Folder) => {
    if (window.confirm(texts.deleteFolder)) {
      void run(async () => {
        await send("DELETE", `/api/folders/${removed.id}`);
        setSelectedFolder(removed.parentId);
      });
    }
  };

  const drop = ({ kind, id }: DroppedItem, target: string | null) => {
    if (kind === "folder") {
      if (id !== target) {
        void run(() =>
          send("PATCH", `/api/folders/${id}`, { parentId: target }),
        );
      }
    } else if (session && id === noteId) {
      void run(() => session.change({ folderId: target }));
    } else {
      void run(() => send("PATCH", `/api/notes/${id}`, { folderId: target }));
    }
  };

  const signOut = () =>
    run(async () => {
      await session?.flush();
      await send("POST", "/api/sign-out");
      window.location.reload();
    });

  useShortcuts({
    search: () => searchRef.current?.select(),
    newNote: () => void createNote(texts.newNote, folderId),
    newFolder: () => setForm({}),
    help: () => setHasHelp(true),
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-6">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="mr-auto inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => open(null)}
            className="outline-none focus-visible:underline"
          >
            <Brand />
          </button>
          <StudioLink locale={locale} />
        </span>
        <LanguageSwitcher current={locale} label={messages[locale].languages} />
        <AccountMenu
          account={account}
          accountUrl={accountUrl}
          texts={texts}
          onShowShortcuts={() => setHasHelp(true)}
          onSignOut={signOut}
        />
      </header>

      <div className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-[17rem_minmax(0,1fr)]">
        <aside
          onKeyDown={moveFocus}
          className="flex flex-col gap-4 md:sticky md:top-6 md:max-h-[calc(100svh-3rem)] md:self-start"
        >
          <input
            ref={searchRef}
            data-list-item
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.nativeEvent.isComposing &&
                query === search.trim() &&
                found?.[0]
              ) {
                open(found[0].id);
              }
            }}
            placeholder={texts.search}
            aria-label={texts.search}
            maxLength={200}
            className={FIELD}
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => void createNote(texts.newNote, folderId)}
              className={PRIMARY_BUTTON}
            >
              {texts.newNote}
            </button>
            <button
              type="button"
              aria-expanded={isTreeOpen}
              onClick={() => setIsTreeOpen(!isTreeOpen)}
              className={`md:hidden ${TEXT_BUTTON}`}
            >
              {texts.notes}
            </button>
          </div>

          {query ? (
            <ul className="min-h-0 overflow-y-auto">
              {found?.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    data-list-item
                    aria-current={note.id === noteId ? "page" : undefined}
                    onClick={() => open(note.id)}
                    className="block w-full rounded-lg px-2 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover aria-[current=page]:bg-line/60"
                  >
                    <span className="block truncate">{note.title}</span>
                    <span className="line-clamp-2 text-base leading-snug text-muted">
                      {note.excerpt}
                    </span>
                  </button>
                </li>
              ))}
              {found?.length === 0 && (
                <li className="px-2 text-muted">{texts.notFound}</li>
              )}
            </ul>
          ) : (
            <nav
              aria-label={texts.notes}
              onDragOver={allowDrop}
              onDrop={(event) => {
                const item = readDrop(event);
                if (item) {
                  drop(item, null);
                }
              }}
              className={`min-h-0 flex-col gap-3 overflow-y-auto pb-6 md:flex ${isTreeOpen ? "flex" : "hidden"}`}
            >
              <NoteTree
                folders={folders}
                notes={notes}
                noteId={noteId}
                folderId={folderId}
                onOpenNote={open}
                onSelectFolder={(id) =>
                  setSelectedFolder(id === folderId ? null : id)
                }
                onDropItem={drop}
              />
              <div className="flex flex-wrap gap-x-5 gap-y-2 px-2">
                <button
                  type="button"
                  onClick={() => setForm({})}
                  className={TEXT_BUTTON}
                >
                  {texts.newFolder}
                </button>
                {folder && (
                  <>
                    <button
                      type="button"
                      onClick={() => setForm({ folder })}
                      className={TEXT_BUTTON}
                    >
                      {texts.editFolder}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFolder(folder)}
                      className={TEXT_BUTTON}
                    >
                      {texts.remove}
                    </button>
                  </>
                )}
              </div>
            </nav>
          )}
        </aside>

        <main className="min-w-0">
          {notice && (
            <p role="alert" className="mb-4 text-danger">
              {notice}
            </p>
          )}
          {session && noteId ? (
            <NoteView
              key={noteId}
              session={session}
              folders={folders}
              notes={notes}
              texts={texts}
              isEditing={isEditing}
              onToggleEditing={() => setIsEditing(!isEditing)}
              onOpen={open}
              onOpenTitle={openTitle}
              onChanged={() => void refresh()}
              onRemove={() => removeNote(noteId)}
            />
          ) : (
            <p className="text-muted">
              {noteId
                ? hasFailed
                  ? texts.noteGone
                  : texts.loading
                : texts.empty}
            </p>
          )}
        </main>
      </div>

      {hasHelp && (
        <ShortcutsDialog texts={texts} onClose={() => setHasHelp(false)} />
      )}
      {form && (
        <FolderDialog
          texts={texts}
          folders={folders}
          folder={form.folder}
          parentId={folderId}
          onSave={(values) => saveFolder(form.folder, values)}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
