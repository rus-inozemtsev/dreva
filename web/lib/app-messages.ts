import type { TableActions } from "@/lib/editor/note-context";
import type { Relation } from "@/lib/conditions";
import type { Locale } from "@/lib/locales";
import type { WebShortcutName } from "@/lib/shortcuts";
import type { Theme } from "@/lib/themes";

/** Keys that work inside lists, forms and tables. */
type ExtraKey =
  | "arrows"
  | "buttons"
  | "cells"
  | "close"
  | "link"
  | "moveColumn"
  | "openLink"
  | "submit";

/** Texts of the working part in one language. */
export interface AppMessages {
  create: string;
  deleted: string;
  undo: string;
  settings: string;
  theme: string;
  themes: Record<Theme, string>;
  notSignedIn: string;
  account: string;
  lastSync: string;
  notYet: string;
  retry: string;
  docs: string;
  backlinks: string;
  cancel: string;
  close: string;
  deleteFolder: string;
  edit: string;
  editFolder: string;
  empty: string;
  emptyTitle: string;
  removeFolder: string;
  exists: string;
  failed: string;
  fileGone: string;
  folder: string;
  invalidName: string;
  keepBoth: string;
  keepMine: string;
  keyboard: string;
  leaveLinks: string;
  name: string;
  newFolder: string;
  newNote: string;
  noFolder: string;
  notFound: string;
  notText: string;
  notes: string;
  nothingFound: string;
  parent: string;
  placeholder: string;
  read: string;
  remove: string;
  restoreFile: string;
  save: string;
  saveFailed: string;
  saved: string;
  saving: string;
  search: string;
  signIn: string;
  signOut: string;
  syncTitle: string;
  syncOff: string;
  syncOn: string;
  stopSync: string;
  syncing: string;
  synced: string;
  syncWaits: string;
  syncFailed: string;
  syncOffline: string;
  syncNow: string;
  syncConflicts: string;
  syncSkipped: string;
  syncDelete: string;
  syncRestore: string;
  signedOutSync: string;
  newTable: string;
  /** Actions with the rows and the columns of a table in a note. */
  tableActions: TableActions;
  tableTitle: string;
  tableView: string;
  filters: string;
  allOf: string;
  anyOf: string;
  noneOf: string;
  addFilter: string;
  removeFilter: string;
  columns: string;
  property: string;
  relation: string;
  value: string;
  yes: string;
  no: string;
  shown: string;
  moreRows: string;
  indexing: string;
  noRows: string;
  invalidTable: string;
  invalidProperties: string;
  noteBusy: string;
  unsupported: string;
  noFormulas: string;
  noGroups: string;
  everyView: string;
  tableChanged: string;
  takeOther: string;
  title: string;
  topLevel: string;
  unsaved: string;
  untitled: string;
  updateLinks: string;
  updateLinksText: string;
  updateLinksTitle: string;
  changedElsewhere: string;
  denied: string;
  offline: string;
  full: string;
  onlyHere: string;
  onlyHereHint: string;
  folderHint: string;
  unsupportedStorage: string;
  compactPanel: string;
  widePanel: string;
  about: string;
  download: string;
  install: string;
  languages: string;
  installPhone: string[];
  installMac: string;
  updateReady: string;
  update: string;
  places: string;
  inBrowser: string;
  openFolder: string;
  importFiles: string;
  importFolder: string;
  exportAll: string;
  downloadNote: string;
  imported: string;
  notImported: string;
  allowTitle: string;
  allowText: string;
  allow: string;
  browserNotes: string;
  server: string;
  syncAbout: string;
  syncNote: string;
  syncDeletions: string;
  otherAccount: string;
  otherTitle: string;
  otherText: string;
  otherDelete: string;
  otherSignIn: string;
  unsentTitle: string;
  unsentText: string;
  deleteData: string;
  deleteTitle: string;
  deleteText: string;
  done: string;
  shortcuts: Record<WebShortcutName | ExtraKey, string>;
  relations: Record<Relation, string>;
  fileProperties: Record<string, string>;
}

/** Texts of the working part in each language. */
export const appMessages: Record<Locale, AppMessages> = {
  en: {
    create: "Create",
    deleted: "Deleted",
    undo: "Undo",
    settings: "Settings",
    theme: "Theme",
    themes: { dark: "Dark", light: "Light", system: "System" },
    notSignedIn: "Not signed in",
    account: "Account",
    lastSync: "Last sync",
    notYet: "Not yet",
    retry: "Try again",
    docs: "Docs",
    backlinks: "Linked from",
    cancel: "Cancel",
    close: "Close",
    deleteFolder: "Delete the folder with everything in it?",
    edit: "Edit",
    editFolder: "Edit folder",
    empty: "Choose a note in the list or create a new one",
    emptyTitle: "Your notes will be here",
    removeFolder: "Delete folder",
    exists: "This name is already taken.",
    failed: "Something went wrong. Please try again.",
    fileGone: "The file was moved or deleted. Its text is still here.",
    folder: "Folder",
    invalidName: "A name cannot start with a dot or contain [ ] | # ^ / \\ :",
    keepBoth: "Keep both",
    keepMine: "Keep my text",
    keyboard: "Keys",
    leaveLinks: "Leave as is",
    name: "Name",
    newFolder: "New folder",
    newNote: "New note",
    noFolder: "No folder",
    notFound: "This file no longer exists.",
    notText: "This file is not a UTF-8 text or is too large.",
    notes: "Notes",
    nothingFound: "Nothing found",
    parent: "Inside folder",
    placeholder: "Write in Markdown. Link to a note: [[title]]",
    read: "Read",
    remove: "Delete",
    restoreFile: "Create the file again",
    save: "Save",
    saveFailed: "Not saved, trying again",
    saved: "Saved",
    saving: "Saving",
    search: "Search",
    signIn: "Sign in",
    signOut: "Sign out",
    syncTitle: "Sync",
    syncOff: "Sync is off",
    syncOn: "Turn on sync",
    stopSync: "Turn off sync",
    syncing: "Syncing…",
    synced: "Synced",
    syncWaits: "Sync needs you",
    syncFailed: "Could not sync",
    syncOffline: "Offline",
    syncNow: "Sync now",
    syncConflicts:
      "Changed in two places. Your text is in these notes, the text from the server is in the originals:",
    syncSkipped:
      "Not synced: the file is not a text, is too large or has a name that the server does not accept:",
    syncDelete: "Delete them everywhere",
    syncRestore: "Bring them back",
    signedOutSync: "Sign in to continue the sync.",
    newTable: "New table",
    tableActions: {
      rowAbove: "Insert a row above",
      rowBelow: "Insert a row below",
      removeRow: "Delete the row",
      columnLeft: "Insert a column to the left",
      columnRight: "Insert a column to the right",
      removeColumn: "Delete the column",
    },
    tableTitle: "Table",
    tableView: "View",
    filters: "Filters",
    allOf: "All conditions",
    anyOf: "Any condition",
    noneOf: "No condition",
    addFilter: "Add a condition",
    removeFilter: "Remove the condition",
    columns: "Columns",
    property: "Property",
    relation: "Relation",
    value: "Value",
    yes: "Yes",
    no: "No",
    shown: "Shown",
    moreRows: "Show more",
    indexing: "Reading the properties of the notes…",
    noRows: "No note satisfies the filters.",
    invalidTable: "This file is not a valid table. It stays as it is.",
    invalidProperties:
      "The properties of this note are not valid YAML. Correct them in the note first.",
    noteBusy: "The note has changes that are not saved. Open it first.",
    unsupported:
      "The app cannot calculate this condition yet, so the table is empty:",
    noFormulas:
      "Columns with formulas stay empty: the app does not calculate them yet.",
    noGroups: "The groups of this view are shown as an order.",
    everyView: "For every view:",
    tableChanged:
      "Another app has changed the file. The table shows the new version, repeat your change.",
    takeOther: "Take the other text",
    title: "Note title",
    topLevel: "At the top level",
    unsaved: "First decide what to do with the unsaved text of the note.",
    untitled: "Untitled",
    updateLinks: "Update links",
    updateLinksText: "Notes with links to update:",
    updateLinksTitle: "Update links in other notes?",
    changedElsewhere:
      "This note was changed in another window. Your text is not saved yet.",
    denied: "The browser has no access to this file. Open the folder again.",
    offline: "No connection. The notes in this browser still work.",
    full: "There is no space left in this browser. Download your notes and free some space.",
    onlyHere: "The data is only in this browser",
    onlyHereHint:
      "The browser can erase it. Sign in to sync the notes, or download them all.",
    folderHint:
      "The files are in the folder on this computer. The sync of the folder is off.",
    unsupportedStorage:
      "This browser does not let the site store notes. Leave the private mode or allow the storage of data.",
    compactPanel: "Make the panel narrow",
    widePanel: "Make the panel wide",
    about: "About Dreva",
    download: "Download for Mac",
    install: "Install",
    languages: "Language",
    installPhone: [
      "Tap Share in Safari.",
      "Choose Add to Home Screen.",
      "Open Dreva from the screen and sign in: it has its own storage.",
    ],
    installMac: "In the Safari menu, choose File, then Add to Dock.",
    updateReady: "A new version is ready",
    update: "Update",
    places: "Where the notes are",
    inBrowser: "In this browser",
    openFolder: "Open a folder…",
    importFiles: "Add files…",
    importFolder: "Add a folder…",
    exportAll: "Download all as .zip",
    downloadNote: "Download the file",
    imported: "Files added:",
    notImported: "Not added:",
    allowTitle: "Allow access to the folder",
    allowText: "The browser asks for it again after a restart. Folder:",
    allow: "Allow access",
    browserNotes: "Notes of this browser",
    server: "Server",
    syncAbout:
      "Notes in this folder and in your account will be joined and stay the same on all your devices. Nothing is deleted at the start. Pictures and other files are not synced yet. The notes are stored on our server without end-to-end encryption.",
    syncNote:
      "Pictures and other files are not synced yet. The notes are stored on our server without end-to-end encryption.",
    syncDeletions:
      "Many notes have disappeared. Files that would be deleted here / notes that would be deleted from the account:",
    otherAccount:
      "This folder was synced with another account. Turn sync off and on again to use the current one.",
    otherTitle: "The notes in this browser belong to another account",
    otherText:
      "Sign in to that account to see them. Or delete them from this browser: what was synced stays in that account.",
    otherDelete: "Delete them here",
    otherSignIn: "Sign in to that account",
    unsentTitle: "Sign out and delete the notes here?",
    unsentText:
      "Some notes or files are only in this browser and will be lost. Download everything first if you need it.",
    deleteData: "Delete the data",
    deleteTitle: "Delete the notes from this browser?",
    deleteText:
      "The notes and files in this browser will be deleted for good. An opened folder on the computer stays as it is.",
    done: "Done",
    shortcuts: {
      search: "Search",
      toggleSidebar: "Wide or narrow panel",
      newNote: "New note",
      newTable: "Create a table",
      newFolder: "New folder",
      toggleEditing: "Edit or read, edit the selected folder",
      editFolder: "Edit the selected folder",
      rename: "Rename the note",
      move: "Move to a folder",
      removeSelected: "Delete the selected note or folder",
      remove: "Delete the open note",
      removeFolder: "Delete the selected folder",
      undo: "Undo the deletion",
      filters: "Conditions of the table",
      columns: "Columns of the table",
      moveColumn: "Move the column in its header",
      cells: "Change a cell or open a note in a table",
      arrows: "Move through the list, open and close folders",
      link: "Link to a note with suggestions",
      openLink: "Open the link at the cursor",
      submit: "Save a form",
      close: "Close, clear the search",
      settings: "Settings",
      help: "This list",
      openFolder: "Open a folder in Chrome or Edge",
      exportAll: "Download all notes",
      downloadNote: "Download the open note",
      sync: "Sync now",
      buttons: "Go to the next button",
    },
    relations: {
      equal: "is",
      notEqual: "is not",
      greater: "more than",
      greaterOrEqual: "at least",
      less: "less than",
      lessOrEqual: "at most",
      contains: "contains",
      notContains: "does not contain",
      isEmpty: "is empty",
      isFilled: "is filled",
    },
    fileProperties: {
      basename: "Name",
      name: "File name",
      path: "Path",
      folder: "Folder",
      ext: "Extension",
      size: "Size",
      ctime: "Created",
      mtime: "Changed",
      tags: "Tags",
    },
  },
  be: {
    create: "Стварыць",
    deleted: "Выдалена",
    undo: "Вярнуць",
    settings: "Налады",
    theme: "Тэма",
    themes: { dark: "Цёмная", light: "Светлая", system: "Як у сістэме" },
    notSignedIn: "Без уваходу",
    account: "Акаўнт",
    lastSync: "Апошняя сінхранізацыя",
    notYet: "Яшчэ не было",
    retry: "Паспрабаваць яшчэ раз",
    docs: "Дакументацыя",
    backlinks: "Спасылаюцца сюды",
    cancel: "Скасаваць",
    close: "Закрыць",
    deleteFolder: "Выдаліць папку з усім змесцівам?",
    edit: "Правіць",
    editFolder: "Змяніць папку",
    empty: "Выберыце нататку ў спісе або стварыце новую",
    emptyTitle: "Тут будуць вашы нататкі",
    removeFolder: "Выдаліць папку",
    exists: "Такая назва ўжо занятая.",
    failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
    fileGone: "Файл перанеслі або выдалілі. Яго тэкст застаўся тут.",
    folder: "Папка",
    invalidName:
      "Назва не можа пачынацца з кропкі і мець знакі [ ] | # ^ / \\ :",
    keepBoth: "Пакінуць абодва",
    keepMine: "Пакінуць мой тэкст",
    keyboard: "Клавішы",
    leaveLinks: "Пакінуць як ёсць",
    name: "Назва",
    newFolder: "Новая папка",
    newNote: "Новая нататка",
    noFolder: "Без папкі",
    notFound: "Гэтага файла больш няма.",
    notText: "Гэты файл не тэкст у UTF-8 або занадта вялікі.",
    notes: "Нататкі",
    nothingFound: "Нічога не знайшлося",
    parent: "Унутры папкі",
    placeholder: "Пішыце ў Markdown. Спасылка на нататку: [[назва]]",
    read: "Чытаць",
    remove: "Выдаліць",
    restoreFile: "Стварыць файл зноў",
    save: "Захаваць",
    saveFailed: "Не захавана, спрабуем яшчэ раз",
    saved: "Захавана",
    saving: "Захоўваем",
    search: "Пошук",
    signIn: "Увайсці",
    signOut: "Выйсці",
    syncTitle: "Сінхранізацыя",
    syncOff: "Сінхранізацыя выключана",
    syncOn: "Уключыць сінхранізацыю",
    stopSync: "Выключыць сінхранізацыю",
    syncing: "Сінхранізуем…",
    synced: "Сінхранізавана",
    syncWaits: "Сінхранізацыя чакае вас",
    syncFailed: "Не атрымалася сінхранізаваць",
    syncOffline: "Няма сувязі",
    syncNow: "Сінхранізаваць зараз",
    syncConflicts:
      "Змененыя ў двух месцах. Ваш тэкст у гэтых нататках, тэкст з сервера ў арыгіналах:",
    syncSkipped:
      "Не сінхранізаваныя: файл не тэкст, занадта вялікі або мае назву, якую сервер не прымае:",
    syncDelete: "Выдаліць усюды",
    syncRestore: "Вярнуць",
    signedOutSync: "Увайдзіце, каб працягнуць сінхранізацыю.",
    newTable: "Новая табліца",
    tableActions: {
      rowAbove: "Дадаць радок вышэй",
      rowBelow: "Дадаць радок ніжэй",
      removeRow: "Выдаліць радок",
      columnLeft: "Дадаць калонку злева",
      columnRight: "Дадаць калонку справа",
      removeColumn: "Выдаліць калонку",
    },
    tableTitle: "Табліца",
    tableView: "Выгляд",
    filters: "Фільтры",
    allOf: "Усе ўмовы",
    anyOf: "Любая ўмова",
    noneOf: "Ніводнай умовы",
    addFilter: "Дадаць умову",
    removeFilter: "Прыбраць умову",
    columns: "Калонкі",
    property: "Уласцівасць",
    relation: "Суадносіны",
    value: "Значэнне",
    yes: "Так",
    no: "Не",
    shown: "Паказана",
    moreRows: "Паказаць яшчэ",
    indexing: "Чытаем уласцівасці нататак…",
    noRows: "Ніводная нататка не адпавядае фільтрам.",
    invalidTable: "Гэты файл не падобны да табліцы. Ён застаецца як ёсць.",
    invalidProperties:
      "Уласцівасці гэтай нататкі запісаныя з памылкай YAML. Спачатку выпраўце іх у нататцы.",
    noteBusy: "У нататцы ёсць незахаваныя змены. Спачатку адкрыйце яе.",
    unsupported:
      "Гэту ўмову праграма пакуль не ўмее лічыць, таму табліца пустая:",
    noFormulas: "Калонкі з формуламі пустыя: праграма іх пакуль не лічыць.",
    noGroups: "Групы гэтага выгляду паказаныя як парадак.",
    everyView: "Для ўсіх выглядаў:",
    tableChanged:
      "Іншая праграма змяніла файл. Табліца паказвае новую версію, паўтарыце змену.",
    takeOther: "Узяць іншы тэкст",
    title: "Назва нататкі",
    topLevel: "На верхнім узроўні",
    unsaved: "Спачатку вырашыце, што рабіць з незахаваным тэкстам нататкі.",
    untitled: "Без назвы",
    updateLinks: "Абнавіць спасылкі",
    updateLinksText: "Нататак са спасылкамі:",
    updateLinksTitle: "Абнавіць спасылкі ў іншых нататках?",
    changedElsewhere:
      "Нататку змянілі ў іншым акне. Ваш тэкст яшчэ не захаваны.",
    denied: "У браўзера няма доступу да гэтага файла. Адкрыйце папку зноў.",
    offline: "Няма сувязі. Нататкі ў гэтым браўзеры працуюць і без яе.",
    full: "У гэтым браўзеры скончылася месца. Спампуйце нататкі і вызваліце месца.",
    onlyHere: "Даныя толькі ў гэтым браўзеры",
    onlyHereHint:
      "Браўзер можа іх сцерці. Увайдзіце, каб сінхранізаваць нататкі, або спампуйце іх усе.",
    folderHint:
      "Файлы ляжаць у папцы на гэтым камп’ютары. Сінхранізацыя папкі выключаная.",
    unsupportedStorage:
      "Гэты браўзер не дае сайту захоўваць нататкі. Выйдзіце з прыватнага рэжыму або дазвольце захоўваць даныя.",
    compactPanel: "Звузіць панэль",
    widePanel: "Пашырыць панэль",
    about: "Пра Dreva",
    download: "Спампаваць для Mac",
    install: "Усталяваць",
    languages: "Мова",
    installPhone: [
      "Націсніце «Абагуліць» у Safari.",
      "Выберыце «На экран „Дадому“».",
      "Адкрыйце Dreva з экрана і ўвайдзіце: у яе асобнае сховішча.",
    ],
    installMac: "У меню Safari выберыце «Файл», потым «Дадаць у Dock».",
    updateReady: "Ёсць новая версія",
    update: "Абнавіць",
    places: "Дзе ляжаць нататкі",
    inBrowser: "У гэтым браўзеры",
    openFolder: "Адкрыць папку…",
    importFiles: "Дадаць файлы…",
    importFolder: "Дадаць папку…",
    exportAll: "Спампаваць усё ў .zip",
    downloadNote: "Спампаваць файл",
    imported: "Дададзена файлаў:",
    notImported: "Не дададзена:",
    allowTitle: "Дазвольце доступ да папкі",
    allowText: "Пасля перазапуску браўзер пытаецца зноў. Папка:",
    allow: "Дазволіць доступ",
    browserNotes: "Нататкі гэтага браўзера",
    server: "Сервер",
    syncAbout:
      "Нататкі з гэтай папкі і з акаўнта аб’яднаюцца і будуць аднолькавыя на ўсіх вашых прыладах. На пачатку нічога не выдаляецца. Малюнкі і іншыя файлы пакуль не сінхранізуюцца. Нататкі ляжаць на нашым серверы без скразнога шыфравання.",
    syncNote:
      "Малюнкі і іншыя файлы пакуль не сінхранізуюцца. Нататкі ляжаць на нашым серверы без скразнога шыфравання.",
    syncDeletions:
      "Знікла шмат нататак. Файлаў будзе выдалена тут / нататак будзе выдалена з акаўнта:",
    otherAccount:
      "Гэтую папку сінхранізавалі з іншым акаўнтам. Выключыце сінхранізацыю і ўключыце зноў, каб узяць цяперашні.",
    otherTitle: "Нататкі ў гэтым браўзеры належаць іншаму акаўнту",
    otherText:
      "Увайдзіце ў той акаўнт, каб іх убачыць. Або выдаліце іх з гэтага браўзера: сінхранізаванае застанецца ў тым акаўнце.",
    otherDelete: "Выдаліць іх тут",
    otherSignIn: "Увайсці ў той акаўнт",
    unsentTitle: "Выйсці і выдаліць нататкі тут?",
    unsentText:
      "Частка нататак або файлаў ёсць толькі ў гэтым браўзеры і знікне. Калі яны патрэбныя, спачатку спампуйце ўсё.",
    deleteData: "Выдаліць даныя",
    deleteTitle: "Выдаліць нататкі з гэтага браўзера?",
    deleteText:
      "Нататкі і файлы ў гэтым браўзеры выдаляцца назаўсёды. Адкрытая папка на камп’ютары застанецца як ёсць.",
    done: "Гатова",
    shortcuts: {
      search: "Пошук",
      toggleSidebar: "Шырокая або вузкая панэль",
      newNote: "Новая нататка",
      newTable: "Стварыць табліцу",
      newFolder: "Новая папка",
      toggleEditing: "Правіць або чытаць, змяніць выбраную папку",
      editFolder: "Змяніць выбраную папку",
      rename: "Змяніць назву",
      move: "Перанесці ў папку",
      removeSelected: "Выдаліць выбраную нататку або папку",
      remove: "Выдаліць адкрытую нататку",
      removeFolder: "Выдаліць выбраную папку",
      undo: "Вярнуць выдаленае",
      filters: "Умовы табліцы",
      columns: "Калонкі табліцы",
      moveColumn: "Перасунуць калонку ў яе загалоўку",
      cells: "Змяніць ячэйку або адкрыць нататку ў табліцы",
      arrows: "Рухацца па спісе, адкрываць і закрываць папкі",
      link: "Спасылка на нататку з падказкамі",
      openLink: "Адкрыць спасылку пад курсорам",
      submit: "Захаваць форму",
      close: "Закрыць, ачысціць пошук",
      settings: "Налады",
      help: "Гэты спіс",
      openFolder: "Адкрыць папку ў Chrome або Edge",
      exportAll: "Спампаваць усе нататкі",
      downloadNote: "Спампаваць адкрытую нататку",
      sync: "Сінхранізаваць зараз",
      buttons: "Да наступнай кнопкі",
    },
    relations: {
      equal: "роўна",
      notEqual: "не роўна",
      greater: "больш за",
      greaterOrEqual: "не менш за",
      less: "менш за",
      lessOrEqual: "не больш за",
      contains: "змяшчае",
      notContains: "не змяшчае",
      isEmpty: "пуста",
      isFilled: "запоўнена",
    },
    fileProperties: {
      basename: "Назва",
      name: "Імя файла",
      path: "Шлях",
      folder: "Папка",
      ext: "Пашырэнне",
      size: "Памер",
      ctime: "Створана",
      mtime: "Зменена",
      tags: "Тэгі",
    },
  },
  ru: {
    create: "Создать",
    deleted: "Удалено",
    undo: "Вернуть",
    settings: "Настройки",
    theme: "Тема",
    themes: { dark: "Тёмная", light: "Светлая", system: "Как в системе" },
    notSignedIn: "Без входа",
    account: "Аккаунт",
    lastSync: "Последняя синхронизация",
    notYet: "Ещё не было",
    retry: "Попробовать ещё раз",
    docs: "Документация",
    backlinks: "Ссылаются сюда",
    cancel: "Отмена",
    close: "Закрыть",
    deleteFolder: "Удалить папку со всем содержимым?",
    edit: "Править",
    editFolder: "Изменить папку",
    empty: "Выберите заметку в списке или создайте новую",
    emptyTitle: "Здесь будут ваши заметки",
    removeFolder: "Удалить папку",
    exists: "Такое название уже занято.",
    failed: "Не получилось. Попробуйте ещё раз.",
    fileGone: "Файл переместили или удалили. Его текст остался здесь.",
    folder: "Папка",
    invalidName:
      "Название не может начинаться с точки и содержать знаки [ ] | # ^ / \\ :",
    keepBoth: "Оставить оба",
    keepMine: "Оставить мой текст",
    keyboard: "Клавиши",
    leaveLinks: "Оставить как есть",
    name: "Название",
    newFolder: "Новая папка",
    newNote: "Новая заметка",
    noFolder: "Без папки",
    notFound: "Этого файла больше нет.",
    notText: "Этот файл не текст в UTF-8 или слишком большой.",
    notes: "Заметки",
    nothingFound: "Ничего не нашлось",
    parent: "Внутри папки",
    placeholder: "Пишите в Markdown. Ссылка на заметку: [[название]]",
    read: "Читать",
    remove: "Удалить",
    restoreFile: "Создать файл снова",
    save: "Сохранить",
    saveFailed: "Не сохранено, пробуем ещё раз",
    saved: "Сохранено",
    saving: "Сохраняем",
    search: "Поиск",
    signIn: "Войти",
    signOut: "Выйти",
    syncTitle: "Синхронизация",
    syncOff: "Синхронизация выключена",
    syncOn: "Включить синхронизацию",
    stopSync: "Выключить синхронизацию",
    syncing: "Синхронизируем…",
    synced: "Синхронизировано",
    syncWaits: "Синхронизация ждёт вас",
    syncFailed: "Не удалось синхронизировать",
    syncOffline: "Нет связи",
    syncNow: "Синхронизировать сейчас",
    syncConflicts:
      "Изменены в двух местах. Ваш текст в этих заметках, текст с сервера в оригиналах:",
    syncSkipped:
      "Не синхронизированы: файл не текст, слишком большой или с названием, которое сервер не принимает:",
    syncDelete: "Удалить везде",
    syncRestore: "Вернуть",
    signedOutSync: "Войдите, чтобы продолжить синхронизацию.",
    newTable: "Новая таблица",
    tableActions: {
      rowAbove: "Добавить строку выше",
      rowBelow: "Добавить строку ниже",
      removeRow: "Удалить строку",
      columnLeft: "Добавить колонку слева",
      columnRight: "Добавить колонку справа",
      removeColumn: "Удалить колонку",
    },
    tableTitle: "Таблица",
    tableView: "Вид",
    filters: "Фильтры",
    allOf: "Все условия",
    anyOf: "Любое условие",
    noneOf: "Ни одного условия",
    addFilter: "Добавить условие",
    removeFilter: "Убрать условие",
    columns: "Колонки",
    property: "Свойство",
    relation: "Отношение",
    value: "Значение",
    yes: "Да",
    no: "Нет",
    shown: "Показано",
    moreRows: "Показать ещё",
    indexing: "Читаем свойства заметок…",
    noRows: "Ни одна заметка не подходит под фильтры.",
    invalidTable: "Этот файл не похож на таблицу. Он остаётся как есть.",
    invalidProperties:
      "Свойства этой заметки записаны с ошибкой YAML. Сначала исправьте их в заметке.",
    noteBusy: "В заметке есть несохранённые изменения. Сначала откройте её.",
    unsupported:
      "Это условие приложение пока не умеет считать, поэтому таблица пустая:",
    noFormulas: "Колонки с формулами пустые: приложение их пока не считает.",
    noGroups: "Группы этого вида показаны как порядок.",
    everyView: "Для всех видов:",
    tableChanged:
      "Другая программа изменила файл. Таблица показывает новую версию, повторите изменение.",
    takeOther: "Взять другой текст",
    title: "Название заметки",
    topLevel: "На верхнем уровне",
    unsaved: "Сначала решите, что делать с несохранённым текстом заметки.",
    untitled: "Без названия",
    updateLinks: "Обновить ссылки",
    updateLinksText: "Заметок со ссылками:",
    updateLinksTitle: "Обновить ссылки в других заметках?",
    changedElsewhere:
      "Заметку изменили в другом окне. Ваш текст ещё не сохранён.",
    denied: "У браузера нет доступа к этому файлу. Откройте папку снова.",
    offline: "Нет связи. Заметки в этом браузере работают и без неё.",
    full: "В этом браузере закончилось место. Скачайте заметки и освободите место.",
    onlyHere: "Данные только в этом браузере",
    onlyHereHint:
      "Браузер может их стереть. Войдите, чтобы синхронизировать заметки, или скачайте их все.",
    folderHint:
      "Файлы лежат в папке на этом компьютере. Синхронизация папки выключена.",
    unsupportedStorage:
      "Этот браузер не даёт сайту хранить заметки. Выйдите из приватного режима или разрешите хранение данных.",
    compactPanel: "Сузить панель",
    widePanel: "Расширить панель",
    about: "О Dreva",
    download: "Скачать для Mac",
    install: "Установить",
    languages: "Язык",
    installPhone: [
      "Нажмите «Поделиться» в Safari.",
      "Выберите «На экран „Домой“».",
      "Откройте Dreva с экрана и войдите: у неё отдельное хранилище.",
    ],
    installMac: "В меню Safari выберите «Файл», затем «Добавить в Dock».",
    updateReady: "Есть новая версия",
    update: "Обновить",
    places: "Где лежат заметки",
    inBrowser: "В этом браузере",
    openFolder: "Открыть папку…",
    importFiles: "Добавить файлы…",
    importFolder: "Добавить папку…",
    exportAll: "Скачать всё в .zip",
    downloadNote: "Скачать файл",
    imported: "Добавлено файлов:",
    notImported: "Не добавлено:",
    allowTitle: "Разрешите доступ к папке",
    allowText: "После перезапуска браузер спрашивает снова. Папка:",
    allow: "Разрешить доступ",
    browserNotes: "Заметки этого браузера",
    server: "Сервер",
    syncAbout:
      "Заметки из этой папки и из аккаунта объединятся и будут одинаковыми на всех ваших устройствах. В начале ничего не удаляется. Картинки и другие файлы пока не синхронизируются. Заметки лежат на нашем сервере без сквозного шифрования.",
    syncNote:
      "Картинки и другие файлы пока не синхронизируются. Заметки лежат на нашем сервере без сквозного шифрования.",
    syncDeletions:
      "Пропало много заметок. Файлов удалится здесь / заметок удалится из аккаунта:",
    otherAccount:
      "Эту папку синхронизировали с другим аккаунтом. Выключите синхронизацию и включите снова, чтобы взять текущий.",
    otherTitle: "Заметки в этом браузере принадлежат другому аккаунту",
    otherText:
      "Войдите в тот аккаунт, чтобы их увидеть. Или удалите их из этого браузера: синхронизированное останется в том аккаунте.",
    otherDelete: "Удалить их здесь",
    otherSignIn: "Войти в тот аккаунт",
    unsentTitle: "Выйти и удалить заметки здесь?",
    unsentText:
      "Часть заметок или файлов есть только в этом браузере и пропадёт. Если они нужны, сначала скачайте всё.",
    deleteData: "Удалить данные",
    deleteTitle: "Удалить заметки из этого браузера?",
    deleteText:
      "Заметки и файлы в этом браузере удалятся насовсем. Открытая папка на компьютере останется как есть.",
    done: "Готово",
    shortcuts: {
      search: "Поиск",
      toggleSidebar: "Широкая или узкая панель",
      newNote: "Новая заметка",
      newTable: "Создать таблицу",
      newFolder: "Новая папка",
      toggleEditing: "Править или читать, изменить выбранную папку",
      editFolder: "Изменить выбранную папку",
      rename: "Изменить название",
      move: "Перенести в папку",
      removeSelected: "Удалить выбранную заметку или папку",
      remove: "Удалить открытую заметку",
      removeFolder: "Удалить выбранную папку",
      undo: "Вернуть удалённое",
      filters: "Условия таблицы",
      columns: "Колонки таблицы",
      moveColumn: "Передвинуть колонку в её заголовке",
      cells: "Изменить ячейку или открыть заметку в таблице",
      arrows: "Двигаться по списку, открывать и закрывать папки",
      link: "Ссылка на заметку с подсказками",
      openLink: "Открыть ссылку под курсором",
      submit: "Сохранить форму",
      close: "Закрыть, очистить поиск",
      settings: "Настройки",
      help: "Этот список",
      openFolder: "Открыть папку в Chrome или Edge",
      exportAll: "Скачать все заметки",
      downloadNote: "Скачать открытую заметку",
      sync: "Синхронизировать сейчас",
      buttons: "К следующей кнопке",
    },
    relations: {
      equal: "равно",
      notEqual: "не равно",
      greater: "больше",
      greaterOrEqual: "не меньше",
      less: "меньше",
      lessOrEqual: "не больше",
      contains: "содержит",
      notContains: "не содержит",
      isEmpty: "пусто",
      isFilled: "заполнено",
    },
    fileProperties: {
      basename: "Название",
      name: "Имя файла",
      path: "Путь",
      folder: "Папка",
      ext: "Расширение",
      size: "Размер",
      ctime: "Создано",
      mtime: "Изменено",
      tags: "Теги",
    },
  },
};
