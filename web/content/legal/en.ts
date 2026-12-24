import type { LegalDocuments } from "@/lib/legal";

/** Legal documents in English. */
export const en: LegalDocuments = {
  privacy: {
    title: "Privacy Policy",
    shortTitle: "Privacy",
    description: "What data Dreva receives and what happens to it.",
    text: `
Effective from 24 December 2026.

Dreva has no ads and no analytics. The Mac app keeps your notes as files on your computer and needs no account. The notes on the site need an account and are stored on our server.

## Account

You sign in through auth.plotno.by. The account is shared by all plotno services. It stores:

- your name and email address
- your password as a hash, not as text
- your sign-ins: their time, IP address and browser details

We send emails to confirm your address and to reset the password through Resend, which receives your email address and the text of the email.

## Notes on the site

- We store the titles and texts of your notes, the names of your folders, the links between notes, and the dates of creation and change. They are tied to the identifier of your account.
- Other users do not see your notes.
- **Notes are not end-to-end encrypted.** Whoever manages the server is technically able to open them, so do not keep passwords in notes.
- Notes are stored until you delete them. A deleted note is removed from the database at once, and you cannot bring it back.
- You can download each note as a Markdown file.
- If a note shows an image from another site, your browser loads it from there, and that site receives your IP address.

There is no button that deletes the whole account. To delete it, write to us through GitHub Issues.

## The Mac app

- The app works with the files in the folder that you choose. It does not send them to us until you turn on the sync.
- If you sign in and turn on the sync for a folder, the app sends the names and texts of all its notes and tables to our server and keeps them equal on your devices. Pictures and other files are not sent. The sync also passes on deletions: a note deleted in the folder is removed from our server, and a note deleted on the site goes to the Trash of the Mac.
- If you turn the sync off, the notes stay both in the folder and on our server.
- If you sign in and choose “Copy to account”, the app sends a copy of that note to our server.
- If a note shows an image from another site, the app loads it from there, and that site receives your IP address.
- The sign-in key is kept in the macOS keychain.
- The app is downloaded from GitHub and looks there for new versions. GitHub receives your IP address and handles it under its [privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## Cookies and the site

- When you sign in, the browser keeps a sign-in cookie. It works on all sites of plotno.by, and signing out ends the session on all of them.
- We do not set cookies for ads or analytics and do not track visitors.
- The local storage of your browser keeps one record: that you have closed the message about cookies. You can delete it in the browser settings.
- The site works through Cloudflare. It receives your IP address and browser details to deliver the pages and protect them from attacks, and may set its own technical cookies for that. See its [privacy policy](https://www.cloudflare.com/privacypolicy/).

## Contact

Write to us through [GitHub Issues](https://github.com/rus-inozemtsev/dreva/issues). Issues are public, so do not put your email address, notes or other personal data there: say what you need, and we will agree on how to send the details.

## Changes

If the way we handle data changes, we will update this page and the date at the top.
`,
  },
  terms: {
    title: "Terms of Use",
    shortTitle: "Terms",
    description: "The rules for using Dreva and its Mac app.",
    text: `
Effective from 24 December 2026.

These terms cover the Dreva site, its server and the Mac app. By using them, you agree to these terms.

## The service

Dreva is free. The source code of [the service](https://github.com/rus-inozemtsev/dreva) and of [the app](https://github.com/rus-inozemtsev/dreva-desktop) is open under the [Apache 2.0 license](https://www.apache.org/licenses/LICENSE-2.0): you may read, change and distribute it if you keep the license and the NOTICE file with the link to the original source.

The Mac app works without an account. To keep notes on the site, you need a plotno account. Keep your password to yourself: everyone who knows it can open your notes.

## Your notes

- The rights to your notes stay with you. You allow us to store the notes that you keep on the site and show them to you.
- Do not keep illegal content or other people’s personal data without their consent.
- Do not try to get into other people’s accounts or disrupt the service.
- We may delete content or close an account that breaks these rules.
- We do not promise to store notes forever. Keep your own copy of what matters to you: each note on the site can be downloaded as a file, and the app changes your own files, so back them up.

What data we store is described in the [Privacy Policy](/legal/privacy).

## No warranty

The site, the server and the app are provided “as is”. We do not guarantee that they will work without errors and interruptions. To the extent permitted by law, we are not liable for losses caused by using them.

## Changes

We may change the service, the app and these terms, or stop the service. We will publish new terms on this page and update the date at the top.

## Contact

Write to us through [GitHub Issues](https://github.com/rus-inozemtsev/dreva/issues). Issues are public, so do not put personal data or notes there.
`,
  },
};
