import type { LegalDocuments } from "@/lib/legal";

/** Legal documents in English. */
export const en: LegalDocuments = {
  privacy: {
    title: "Privacy Policy",
    description: "What data Dreva receives and what happens to it.",
    text: `
Effective from 30 December 2026.

Dreva has no ads. The Mac app has no analytics either. Without an account your notes stay with you: in the browser on the site, in your folder in the Mac app. They get to our server only if you sign in and they start to sync.

## Account

You sign in through account.plotno.by. The account is shared by all Plotno services. It stores:

- your name and email address
- your password as a hash, not as text
- your sign-ins: their time, IP address and browser details

We send emails to confirm your address and to reset the password through Resend, which receives your email address and the text of the email.

## Notes on the site

- Without an account, the notes, tables and pictures are in the database of your browser, and we do not receive them. The browser can erase them, for example when it runs out of space or when you clear its data, so keep a copy.
- If you sign in, the notes and tables of the browser are added to the account and stored on our server: their titles, texts, folders, the links between them and dates. Pictures are not sent.
- In Chrome and Edge you can open a folder of your computer. The site reads and changes the files in it with your permission. The notes of the folder are sent to the server only if you turn on its sync.
- Other users do not see your notes.
- **Notes are not end-to-end encrypted.** Whoever manages the server is technically able to open synced notes, so do not keep passwords in them.
- Synced notes are stored until you delete them. A deleted note is removed from the server, and you cannot bring it back.
- When you sign out, the notes in the browser are erased and stay on the server. A folder on your computer does not change.
- You can download all notes in one archive.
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
- To know how many people visit the site and download the apps, we count page visits and clicks on the download buttons. Umami does this on our server. It stores the address of the page, the site that you came from, your browser, system, device type, screen size, language, country, region and city. The location comes from your IP address, and the IP address itself is not stored. Umami recognizes repeated visits by a code that it computes from the IP address and the data about the browser. The code changes once a month. Your notes do not get into the statistics.
- We do not set cookies for ads or analytics.
- A language cookie remembers the language that you choose. It works on all sites of plotno.by.
- The storage of your browser keeps the notes and what the site needs to work: its files for the work without a connection, the name and email address of your account, the open note and folders, and the mark about the closed message. You can delete them in the settings of Dreva or of the browser.
- The website is served through our server in Russia. It passes encrypted requests to the main server and sees your IP address, but not the contents of the requests.

## Contact

Write to us through [GitHub Issues](https://github.com/rus-inozemtsev/dreva/issues). Issues are public, so do not put your email address, notes or other personal data there: say what you need, and we will agree on how to send the details.

## Changes

If the way we handle data changes, we will update this page and the date at the top.
`,
  },
  terms: {
    title: "Terms of Use",
    description: "The rules for using Dreva and its Mac app.",
    text: `
Effective from 24 December 2026.

These terms cover the Dreva site, its server and the Mac app. By using them, you agree to these terms.

## The service

All features of Dreva are free. A Plotno account includes 500 MB of storage for all products together, and you can get more space with a [plan](https://plotno.by/pricing).

The source code of [the service](https://github.com/rus-inozemtsev/dreva) and of [the app](https://github.com/rus-inozemtsev/dreva-desktop) is open under the [PolyForm Strict 1.0.0 license](https://polyformproject.org/licenses/strict/1.0.0) with [additional permissions](https://github.com/rus-inozemtsev/dreva/blob/main/ADDITIONAL-PERMISSIONS.md).

The site and the Mac app work without an account. You need a Plotno account to sync the notes. Keep your password to yourself: everyone who knows it can open your notes.

## Your notes

- The rights to your notes stay with you. You allow us to store the notes that you sync and show them to you.
- Do not keep illegal content or other people’s personal data without their consent.
- Do not try to get into other people’s accounts or disrupt the service.
- We may delete content or close an account that breaks these rules.
- We do not promise to store notes forever. Keep your own copy of what matters to you: you can download all notes in one archive. Notes without the sync are only in your browser or in your folder, and we cannot restore them.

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
