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
import { NoteTree } from "@/components/NoteTree";
import { NoteView } from "@/components/NoteView";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { StudioLink } from "@/components/StudioLink";
import { ToolButton } from "@/components/ToolButton";
import { UndoNotice } from "@/components/UndoNotice";
import { ApiError, load, send } from "@/lib/api";
import { allowDrop, type DroppedItem, readDrop } from "@/lib/drag";
import { DOWNLOAD_URL } from "@/lib/download";
import {
  focusedTreeItem,
  focusTreeItem,
  leaveTreeItem,
  moveFocus,
} from "@/lib/list-keys";
import type { Locale } from "@/lib/locales";
import { errorText, messages } from "@/lib/messages";
import { useShortcuts, useShortcutText } from "@/lib/shortcuts";
import { plainText } from "@/lib/plain-text";
import { ACTION_BUTTON, FIELD } from "@/lib/styles";
import type {
  Account,
  Folder,
  FoundNote,
  Note,
  NoteSummary,
} from "@/lib/types";
import { useDebounced } from "@/lib/use-debounced";
import { openNote, useOpenNote } from "@/lib/use-open-note";
import { useRemoval } from "@/lib/use-removal";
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
  const removal = useRemoval();
  const { data: allFolders = initialFolders } = useSWR<Folder[]>(
    "/api/folders",
    load,
    { fallbackData: initialFolders },
  );
  const { data: allNotes = initialNotes } = useSWR<NoteSummary[]>(
    "/api/notes",
    load,
    { fallbackData: initialNotes },
  );
  const settledSearch = useDebounced(search.trim(), SEARCH_DELAY);
  const query = search.trim() && settledSearch;
  const { data: allFound } = useSWR<FoundNote[]>(
    query ? `/api/notes/search?q=${encodeURIComponent(query)}` : null,
    load,
    { keepPreviousData: true },
  );

  const isVisible = ({ id }: { id: string }) => !removal.hidden.includes(id);

  /** Returns the nearest folder above that is not hidden. */
  const visibleParent = (id: string | null): string | null => {
    const parent = allFolders.find((item) => item.id === id);
    return parent && !isVisible(parent)
      ? visibleParent(parent.parentId)
      : (parent?.id ?? null);
  };
  const folders = allFolders
    .filter(isVisible)
    .map((item) => ({ ...item, parentId: visibleParent(item.parentId) }));
  const notes = allNotes
    .filter(isVisible)
    .map((item) => ({ ...item, folderId: visibleParent(item.folderId) }));
  const found = allFound?.filter(isVisible);

  const { id: openId, session, hasFailed } = useOpenNote();
  const noteId = openId && isVisible({ id: openId }) ? openId : null;
  const folder = folders.find(({ id }) => id === selectedFolder);
  const folderId = folder?.id ?? null;
  const searchKeys = useShortcutText("search");
  const createKeys = useShortcutText("newNote");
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
      await removal.finish();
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

  /**
   * Deletes a note or a folder after the time during which the user can return it.
   *
   * - moves the focus to the neighbor in the tree
   * - closes the deleted note, or selects the parent of the deleted folder
   * - returns the note, the folder and the focus if the deletion is undone
   */
  const remove = (item: DroppedItem) => {
    const { kind, id } = item;
    const isOpen = kind === "note" && id === noteId;
    leaveTreeItem();
    removal.start({
      id,
      onCommit: async () => {
        try {
          await send(
            "DELETE",
            kind === "note" ? `/api/notes/${id}` : `/api/folders/${id}`,
          );
        } catch (error) {
          setNotice(
            errorText(texts, error instanceof ApiError ? error.code : ""),
          );
        }
        await refresh();
      },
      onUndo: () => {
        if (isOpen) {
          openNote(id);
        } else if (kind === "folder") {
          setSelectedFolder(id);
        }
        focusTreeItem(item);
      },
    });
    if (isOpen) {
      void session?.flush();
      open(null);
    } else if (kind === "folder") {
      setSelectedFolder(visibleParent(id));
    }
  };

  const saveFolder = async (
    edited: Folder | undefined,
    values: FolderValues,
  ) => {
    await removal.finish();
    if (edited) {
      await send("PATCH", `/api/folders/${edited.id}`, values);
    } else {
      const { data } = await send<Folder>("POST", "/api/folders", values);
      setSelectedFolder(data.id);
    }
    await refresh();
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

  const createHere = () => void createNote(texts.newNote, folderId);

  /** Shows the list on a small screen and selects the text of the search. */
  const focusSearch = () => {
    setIsTreeOpen(true);
    setTimeout(() => searchRef.current?.select());
  };

  useShortcuts({
    search: focusSearch,
    newNote: createHere,
    newFolder: () => setForm({}),
    toggleEditing: () => {
      const item = focusedTreeItem();
      const edited = folders.find(({ id }) => id === item?.id);
      if (!edited) {
        return false;
      }
      setForm({ folder: edited });
    },
    removeSelected: () => {
      const item = focusedTreeItem();
      if (!item) {
        return false;
      }
      remove(item);
    },
    undo: removal.undo,
    help: () => setHasHelp(true),
  });

  return (
    <div className="flex h-svh flex-col text-base">
      <header className="flex h-bar shrink-0 items-center gap-2 border-b border-line px-4 sm:gap-3">
        <ToolButton
          icon="menu"
          label={texts.menu}
          className="-ml-2 lg:hidden"
          onClick={() => setIsTreeOpen(!isTreeOpen)}
        />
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
        <a
          href={DOWNLOAD_URL}
          className="rounded-sm text-sm underline decoration-foreground/25 underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 max-sm:hidden"
        >
          {texts.download}
        </a>
        <AccountMenu
          locale={locale}
          account={account}
          accountUrl={accountUrl}
          onSignOut={async () => {
            await removal.finish();
            await session?.flush();
          }}
        />
      </header>
      {notice && (
        <p
          role="alert"
          className="shrink-0 border-b border-danger/30 bg-surface px-4 py-2 text-sm text-danger"
        >
          {notice}
        </p>
      )}

      <div className="relative flex min-h-0 flex-1">
        {isTreeOpen && (
          <div
            aria-hidden="true"
            onClick={() => setIsTreeOpen(false)}
            className="absolute inset-0 z-10 bg-foreground/30 lg:hidden"
          />
        )}
        <aside
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              if (search) {
                setSearch("");
              } else {
                setIsTreeOpen(false);
              }
            }
            moveFocus(event);
          }}
          className={`w-sidebar shrink-0 flex-col gap-3 border-r border-line bg-background p-3 pb-2 max-lg:absolute max-lg:inset-y-0 max-lg:left-0 max-lg:z-20 max-lg:shadow-xl lg:flex ${isTreeOpen ? "flex" : "hidden"}`}
        >
          <div className="flex gap-2">
            <label className="relative block min-w-0 flex-1">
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
                className={`pl-8! ${FIELD}`}
              />
            </label>
            <button
              type="button"
              title={`${texts.newNote} ${createKeys}`.trim()}
              onClick={createHere}
              aria-label={texts.newNote}
              className={`px-2.5! ${ACTION_BUTTON}`}
            >
              <Icon name="plus" />
            </button>
          </div>

          {query ? (
            <ul className="min-h-0 flex-1 overflow-y-auto pb-4">
              {found?.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    data-list-item
                    aria-current={note.id === noteId ? "page" : undefined}
                    onClick={() => open(note.id)}
                    className="block w-full rounded-control px-2 py-1.5 text-left text-sm outline-none hover:bg-hover focus-visible:bg-hover aria-[current=page]:bg-line/60"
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
                      onClick={() => remove({ kind: "folder", id: folder.id })}
                    />
                  </>
                )}
                <ToolButton
                  icon="newFolder"
                  label={texts.newFolder}
                  shortcut="newFolder"
                  onClick={() => setForm({})}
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
          <div className="-mb-1 border-t border-line pt-1">
            <ToolButton
              icon="keys"
              label={texts.keyboard}
              shortcut="help"
              hasLabel
              onClick={() => setHasHelp(true)}
            />
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col overflow-y-auto px-4 pt-3 pb-24 md:px-10">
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
              onRemove={() => remove({ kind: "note", id: noteId })}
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
              onCreate={createHere}
            />
          )}
        </main>
      </div>

      {removal.canUndo && (
        <UndoNotice texts={texts} onUndo={() => removal.undo()} />
      )}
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
