# Dreva

Markdown notes with folders, search, tables and links to each other, available at <https://dreva.plotno.by>. They work in the browser without an account and without a connection. The Mac app that works with a folder of Markdown files, offline and without an account, is in [dreva-desktop](https://github.com/rus-inozemtsev/dreva-desktop).

## Services

| Service     | Folder | Purpose                                                                             | Knows only                                                  |
| ----------- | ------ | ----------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `dreva-web` | `web`  | Next.js: the landing page and the installable web app. Forwards `/api/*` to the API | `DREVA_API_URL`, `AUTH_URL`, `PUBLIC_URL`                   |
| `dreva-api` | `api`  | Elysia. Stores notes and folders, applies migrations on startup                     | `DATABASE_URL`, `AUTH_API_URL`, `AUTH_ISSUER`, `PUBLIC_URL` |
| `dreva-pg`  | none   | Postgres. Only the API connects to it                                               | nothing                                                     |

Only `dreva-web` has a public domain. The services share no files, so each of them can move to another server: run it there and change the address in the variable.

## Sign-in

Accounts belong to [plotno-auth](https://github.com/rus-inozemtsev/plotno-auth).

- The website uses the session cookie of `*.plotno.by`. The API checks it with a request to the auth API.
- Applications send an access token in the `Authorization: Bearer` header. The API checks its signature with the public keys of the auth API.

## API

| Request                    | Action                                                                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/me`              | Identifier, name, email and language of the user                                                                              |
| `POST /api/language`       | Changes the language of the account: `language`                                                                               |
| `POST /api/sign-out`       | Ends the session on all sites of `*.plotno.by`                                                                                |
| `GET /api/folders`         | All folders of the user                                                                                                       |
| `POST /api/folders`        | Creates a folder: `name`, `parentId`                                                                                          |
| `PATCH /api/folders/:id`   | Renames or moves a folder                                                                                                     |
| `DELETE /api/folders/:id`  | Deletes a folder. Its contents move one level up                                                                              |
| `GET /api/notes`           | All notes of the user without their contents                                                                                  |
| `GET /api/notes/search?q=` | Notes that contain all words of the query, with excerpts                                                                      |
| `GET /api/notes/:id`       | A note with its content and the notes that link to it                                                                         |
| `POST /api/notes`          | Creates a note: `title`, `content`, `folderId`. Without a title, takes it from the first line. Adds a number to a taken title |
| `PATCH /api/notes/:id`     | Changes the title, the folder or the content. A new title is also written to the links in other notes                         |
| `DELETE /api/notes/:id`    | Deletes a note                                                                                                                |

| Request of the synchronization        | Action                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| `GET /api/sync/notes`                 | Hashes of the buckets into which the notes are divided. Supports `If-None-Match` |
| `POST /api/sync/buckets`              | Identifiers, paths and versions of the notes in the buckets `keys`               |
| `POST /api/sync/contents`             | Contents of the notes `ids`                                                      |
| `POST /api/sync/notes`                | Creates a note: `path`, `content`. Creates the folders of the path               |
| `PUT /api/sync/notes/:id/content`     | Changes the content: `content`, `version`                                        |
| `PUT /api/sync/notes/:id/path`        | Moves the note: `path`. Deletes the folders that become empty                    |
| `DELETE /api/sync/notes/:id?version=` | Deletes the note if it has this version                                          |

A path consists of the names of the folders and the title, without the extension of the file. A bucket holds the notes whose identifiers start with the same two characters.

A change of the content needs the `version` on which it is based. If the note has a newer version, the API answers 409 with the error `note_changed`.

## Links

`[[Title]]` links to the note with this title. `[[Title|text]]` shows another text, `[[Title#Heading]]` names a part of the note. The case of the letters does not matter, and a link prefers the note whose name is unique. Notes with equal titles in different folders are linked by their paths.

## Languages

The landing and the legal pages have an address for each language: English pages have no prefix, Belarusian pages start with `/be`, Russian pages with `/ru`. Addresses with `/en` redirect to the pages without a prefix. The privacy policy and the terms of use are in `web/content/legal`: update them when the handling of data changes.

The addresses of the web app do not depend on the language. It takes the language of the account, then the cookie `language` of `*.plotno.by`, then the language of the browser.

## Web app

`/app` works without an account. The server renders its frame, and the notes stay on the device.

- **Storage.** The notes are in IndexedDB of the browser. Chrome and Edge can also open a folder of the computer. `web/lib/vault` gives both the same interface.
- **Address of a note.** The path of the open note is after `#`, so the browser does not send it to the server.
- **Title of a new note.** It comes from the first line of the text when the cursor leaves the line or the note, until the user names the note. The links to the note are updated. The code is in `web/lib/note-naming.ts`.
- **Synchronization.** After the sign-in, the notes of the browser are synchronized with the account. An opened folder is synchronized only if the user turns it on. The code is in `web/lib/sync`.
- **Without a connection.** `web/pwa/sw.js` keeps the frame of the app in each language, served from `/app/offline/*`, and the build files. It keeps no notes.
- **Sign-out.** It sends the last changes, asks if something would be lost, and erases the data of the browser.
- **Client components.** Only the parts that change in the browser have `"use client"`. `web/lib/state.ts` holds the state that they share. They get the texts of one language through `TextsProvider`. `Editor.tsx` is longer than 150 lines because it holds the whole configuration of CodeMirror.

## Keyboard

All main actions of the web app have key combinations. They are listed in `web/lib/shortcuts.ts`, and `?` or `⌘/` (`Ctrl+/`) shows them on the page.

## Run locally

1. Copy `.env.example` to `.env`.
2. Start the services and open <http://localhost:3300>:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build
```

## Checks

Install the pre-commit hook once. It runs the linter, the formatter and the type checker of Bun in `api` and in `web`, and the tests of `web`:

```bash
bun install
```

Run the same checks by hand:

```bash
bun run check
```

The tests of the API need an empty Postgres database:

```bash
DATABASE_URL=postgres://user:password@localhost:5432/test bun test
```

## Deployment

Compose `dreva` in Dokploy, project plotno.by, branch `main`. The variables are described in `.env.example`.

## License

The code is available under the [Apache License 2.0](LICENSE). You may read, change and distribute it if you keep the license and the [NOTICE](NOTICE) file with the link to the original source.
