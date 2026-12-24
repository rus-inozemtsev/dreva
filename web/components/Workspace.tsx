/**
 * @see https://swr.vercel.app/docs/mutation
 */
"use client";

import { useRef, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { AccountMenu } from "@/components/AccountMenu";
import { Brand } from "@/components/Brand";
import { EmptyState } from "@/components/EmptyState";
import { FolderDialog, type FolderValues } from "@/components/FolderDialog";
import { Icon } from "@/components/Icon";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { NoteTree } from "@/components/NoteTree";
import { NoteView } from "@/components/NoteView";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { StudioLink } from "@/components/StudioLink";
import { ToolButton } from "@/components/ToolButton";
import { ApiError, load, send } from "@/lib/api";
import { allowDrop, type DroppedItem, readDrop } from "@/lib/drag";
import { DOWNLOAD_URL } from "@/lib/download";
import { moveFocus } from "@/lib/list-keys";
import { ABOUT_PAGE, type Locale, localePath } from "@/lib/locales";
import { errorText, messages } from "@/lib/messages";
import { useShortcuts, useShortcutText } from "@/lib/shortcuts";
import { plainText } from "@/lib/plain-text";
import { FIELD, OUTLINE_BUTTON } from "@/lib/styles";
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
  const searchKeys = useShortcutText("search");
  /** True if a small screen shows the list instead of the note. */
  const hasList = isTreeOpen || (!noteId && notes.length + folders.length > 0);
  const collator = new Intl.Collator(locale, { numeric: true });
  const sortedFolders = folders.toSorted((first, second) =>
    collator.compare(first.name, second.name),
  );
  const sortedNotes = notes.toSorted((first, second) =>
    collator.compare(first.title, second.title),
  );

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
    <div className="flex h-svh flex-col text-base">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-4 sm:gap-3">
        <span className="mr-auto inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => open(null)}
            className="outline-none focus-visible:underline"
          >
            <Brand />
          </button>
          <span className="max-sm:hidden">
            <StudioLink locale={locale} />
          </span>
        </span>
        <a href={DOWNLOAD_URL} className={`max-md:hidden ${OUTLINE_BUTTON}`}>
          <Icon name="download" />
          {texts.download}
        </a>
        <span className="px-1 text-sm">
          <LanguageSwitcher
            current={locale}
            label={messages[locale].languages}
          />
        </span>
        <AccountMenu
          account={account}
          accountUrl={accountUrl}
          aboutUrl={localePath(locale, ABOUT_PAGE)}
          texts={texts}
          onShowShortcuts={() => setHasHelp(true)}
          onSignOut={signOut}
        />
      </header>
      {notice && (
        <p
          role="alert"
          className="shrink-0 border-b border-danger/30 bg-white px-4 py-2 text-sm text-danger"
        >
          {notice}
        </p>
      )}

      <div className="grid min-h-0 flex-1 md:grid-cols-[17rem_minmax(0,1fr)]">
        <aside
          onKeyDown={moveFocus}
          className={`min-h-0 min-w-0 flex-col gap-3 border-line bg-hover/40 px-3 pt-3 md:flex md:border-r ${hasList ? "flex" : "hidden"}`}
        >
          <label className="relative block">
            <Icon
              name="search"
              className="absolute top-1/2 left-2.5 -translate-y-1/2 text-muted"
            />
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
              placeholder={`${texts.search} ${searchKeys}`.trim()}
              aria-label={texts.search}
              maxLength={200}
              className={`pl-8! text-sm ${FIELD}`}
            />
          </label>

          {query ? (
            <ul className="min-h-0 overflow-y-auto pb-4">
              {found?.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    data-list-item
                    aria-current={note.id === noteId ? "page" : undefined}
                    onClick={() => open(note.id)}
                    className="block w-full rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-hover focus-visible:bg-hover aria-[current=page]:bg-line/60"
                  >
                    <span className="block truncate font-medium">
                      {note.title}
                    </span>
                    <span className="line-clamp-2 leading-snug text-muted">
                      {plainText(note.excerpt)}
                    </span>
                  </button>
                </li>
              ))}
              {found?.length === 0 && (
                <li className="px-2 text-sm text-muted">{texts.notFound}</li>
              )}
            </ul>
          ) : (
            <>
              <div className="flex items-center">
                <h2 className="mr-auto truncate px-2 text-sm text-muted">
                  {folder ? folder.name : texts.notes}
                </h2>
                {folder && (
                  <>
                    <ToolButton
                      icon="edit"
                      label={texts.editFolder}
                      onClick={() => setForm({ folder })}
                    />
                    <ToolButton
                      icon="trash"
                      label={texts.removeFolder}
                      onClick={() => removeFolder(folder)}
                    />
                  </>
                )}
                <ToolButton
                  icon="newFolder"
                  label={texts.newFolder}
                  shortcut="newFolder"
                  onClick={() => setForm({})}
                />
                <ToolButton
                  icon="plus"
                  label={texts.newNote}
                  shortcut="newNote"
                  onClick={() => void createNote(texts.newNote, folderId)}
                />
              </div>
              <nav
                aria-label={texts.notes}
                onDragOver={allowDrop}
                onDrop={(event) => {
                  const item = readDrop(event);
                  if (item) {
                    drop(item, null);
                  }
                }}
                className="min-h-0 flex-1 overflow-y-auto pb-6"
              >
                <NoteTree
                  folders={sortedFolders}
                  notes={sortedNotes}
                  noteId={noteId}
                  folderId={folderId}
                  onOpenNote={open}
                  onSelectFolder={(id) =>
                    setSelectedFolder(id === folderId ? null : id)
                  }
                  onDropItem={drop}
                />
              </nav>
            </>
          )}
        </aside>

        <main
          className={`min-w-0 overflow-y-auto px-5 pt-3 pb-24 md:px-10 ${hasList ? "max-md:hidden" : ""}`}
        >
          <ToolButton
            icon="back"
            label={texts.notes}
            hasLabel
            className={`-ml-2 mb-1 md:hidden ${notes.length > 0 ? "" : "hidden"}`}
            onClick={() => setIsTreeOpen(true)}
          />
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
          ) : noteId ? (
            <p className="text-muted">
              {hasFailed ? texts.noteGone : texts.loading}
            </p>
          ) : (
            <EmptyState
              locale={locale}
              notes={notes}
              texts={texts}
              onOpen={open}
              onCreate={() => void createNote(texts.newNote, folderId)}
            />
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
