import type { Locale } from "@/lib/locales";

/** Texts of the notes page. */
interface WorkspaceMessages {
  account: string;
  backlinks: string;
  cancel: string;
  changedElsewhere: string;
  deleteFolder: string;
  deleteNote: string;
  download: string;
  edit: string;
  editFolder: string;
  empty: string;
  export: string;
  failed: string;
  folder: string;
  invalidTitle: string;
  keepMine: string;
  loading: string;
  name: string;
  newFolder: string;
  newNote: string;
  noFolder: string;
  noteGone: string;
  notFound: string;
  notes: string;
  parent: string;
  placeholder: string;
  read: string;
  remove: string;
  save: string;
  saved: string;
  saveFailed: string;
  saving: string;
  search: string;
  signOut: string;
  takeOther: string;
  title: string;
  titleExists: string;
  topLevel: string;
  untitled: string;
}

/** Texts of the website in one language. */
export interface Messages {
  title: string;
  description: string;
  headline: string;
  lead: string;
  start: string;
  signIn: string;
  download: string;
  languages: string;
  ornament: string;
  features: { title: string; text: string }[];
  workspace: WorkspaceMessages;
}

/** Texts of the website in each language. */
export const messages: Record<Locale, Messages> = {
  be: {
    title: "Dreva — нататкі, звязаныя паміж сабой",
    description:
      "Нататкі ў Markdown з папкамі, пошукам і спасылкамі адна на адну.",
    headline: "Нататкі, якія растуць разам з\u00a0думкамі",
    lead: "Пішыце ў Markdown, раскладвайце па папках і звязвайце нататкі спасылкамі. З асобных запісаў вырастае дрэва ведаў.",
    start: "Пачаць",
    signIn: "Увайсці",
    download: "Спампаваць для Mac",
    languages: "Мова",
    ornament: "Арнамент «Дрэва» з чырвоных крыжыкаў",
    features: [
      {
        title: "Спасылкі паміж нататкамі",
        text: "Напішыце [[назву]], і нататкі звязаныя. Пад кожнай відаць, адкуль на яе спасылаюцца.",
      },
      {
        title: "Просты Markdown",
        text: "Загалоўкі, спісы, табліцы і код. Звычайны тэкст, які заўсёды можна забраць з сабой.",
      },
      {
        title: "Хуткі запіс на Mac",
        text: "На Mac націсніце ⌃⌥⌘N, запішыце думку, і яна ўжо ў нататках.",
      },
      {
        title: "Лёгка знайсці",
        text: "Папкі ўнутры папак і пошук па ўсім тэксце.",
      },
    ],
    workspace: {
      account: "Акаўнт",
      backlinks: "Спасылаюцца сюды",
      cancel: "Скасаваць",
      changedElsewhere:
        "Нататка змянілася ў іншым акне. Ваш тэкст яшчэ не захаваны.",
      deleteFolder:
        "Выдаліць папку? Нататкі і папкі з яе пяройдуць на ўзровень вышэй.",
      deleteNote: "Выдаліць нататку? Вярнуць яе будзе нельга.",
      download: "Спампаваць для Mac",
      edit: "Правіць",
      editFolder: "Змяніць папку",
      empty: "Стварыце першую нататку або выберыце яе ў спісе.",
      export: "Спампаваць .md",
      failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
      folder: "Папка",
      invalidTitle: "У назве нельга выкарыстоўваць [ ] | #.",
      keepMine: "Пакінуць мой тэкст",
      loading: "Загрузка…",
      name: "Назва",
      newFolder: "Новая папка",
      newNote: "Новая нататка",
      noFolder: "Без папкі",
      noteGone: "Гэтай нататкі больш няма.",
      notFound: "Нічога не знайшлося.",
      notes: "Нататкі",
      parent: "Унутры папкі",
      placeholder: "Пішыце ў Markdown. Спасылка на нататку: [[назва]]",
      read: "Чытаць",
      remove: "Выдаліць",
      save: "Захаваць",
      saved: "Захавана",
      saveFailed: "Не захавана, спрабуем яшчэ раз",
      saving: "Захоўваем…",
      search: "Пошук па нататках",
      signOut: "Выйсці",
      takeOther: "Узяць новы тэкст",
      title: "Назва нататкі",
      titleExists: "Нататка з такой назвай ужо ёсць.",
      topLevel: "На верхнім узроўні",
      untitled: "Без назвы",
    },
  },
  ru: {
    title: "Dreva — заметки, связанные между собой",
    description:
      "Заметки в Markdown с папками, поиском и ссылками друг на друга.",
    headline: "Заметки, которые растут вместе с\u00a0мыслями",
    lead: "Пишите в Markdown, раскладывайте по папкам и связывайте заметки ссылками. Из отдельных записей вырастает дерево знаний.",
    start: "Начать",
    signIn: "Войти",
    download: "Скачать для Mac",
    languages: "Язык",
    ornament: "Орнамент «Дрэва» из красных крестиков",
    features: [
      {
        title: "Ссылки между заметками",
        text: "Напишите [[название]], и заметки связаны. Под каждой видно, откуда на неё ссылаются.",
      },
      {
        title: "Простой Markdown",
        text: "Заголовки, списки, таблицы и код. Обычный текст, который всегда можно забрать с собой.",
      },
      {
        title: "Быстрая запись на Mac",
        text: "На Mac нажмите ⌃⌥⌘N, запишите мысль, и она уже в заметках.",
      },
      {
        title: "Легко найти",
        text: "Папки внутри папок и поиск по всему тексту.",
      },
    ],
    workspace: {
      account: "Аккаунт",
      backlinks: "Ссылаются сюда",
      cancel: "Отмена",
      changedElsewhere:
        "Заметка изменилась в другом окне. Ваш текст ещё не сохранён.",
      deleteFolder:
        "Удалить папку? Заметки и папки из неё перейдут на уровень выше.",
      deleteNote: "Удалить заметку? Вернуть её будет нельзя.",
      download: "Скачать для Mac",
      edit: "Править",
      editFolder: "Изменить папку",
      empty: "Создайте первую заметку или выберите её в списке.",
      export: "Скачать .md",
      failed: "Не получилось. Попробуйте ещё раз.",
      folder: "Папка",
      invalidTitle: "В названии нельзя использовать [ ] | #.",
      keepMine: "Оставить мой текст",
      loading: "Загрузка…",
      name: "Название",
      newFolder: "Новая папка",
      newNote: "Новая заметка",
      noFolder: "Без папки",
      noteGone: "Этой заметки больше нет.",
      notFound: "Ничего не нашлось.",
      notes: "Заметки",
      parent: "Внутри папки",
      placeholder: "Пишите в Markdown. Ссылка на заметку: [[название]]",
      read: "Читать",
      remove: "Удалить",
      save: "Сохранить",
      saved: "Сохранено",
      saveFailed: "Не сохранено, пробуем ещё раз",
      saving: "Сохраняем…",
      search: "Поиск по заметкам",
      signOut: "Выйти",
      takeOther: "Взять новый текст",
      title: "Название заметки",
      titleExists: "Заметка с таким названием уже есть.",
      topLevel: "На верхнем уровне",
      untitled: "Без названия",
    },
  },
  en: {
    title: "Dreva — notes that link to each other",
    description:
      "Markdown notes with folders, search and links from one note to another.",
    headline: "Notes that grow with your\u00a0thoughts",
    lead: "Write in Markdown, sort notes into folders and link them together. Separate notes grow into a tree of knowledge.",
    start: "Get started",
    signIn: "Sign in",
    download: "Download for Mac",
    languages: "Language",
    ornament: "The “Dreva” ornament: a tree of red cross-stitches",
    features: [
      {
        title: "Links between notes",
        text: "Write a [[title]] and the notes are linked. Under each note you see what links to it.",
      },
      {
        title: "Plain Markdown",
        text: "Headings, lists, tables and code. Plain text that you can always take with you.",
      },
      {
        title: "Quick capture on a Mac",
        text: "On a Mac, press ⌃⌥⌘N, write the thought down, and it is in your notes.",
      },
      {
        title: "Easy to find",
        text: "Folders inside folders, and search through the full text.",
      },
    ],
    workspace: {
      account: "Account",
      backlinks: "Linked from",
      cancel: "Cancel",
      changedElsewhere:
        "This note was changed in another window. Your text is not saved yet.",
      deleteFolder:
        "Delete this folder? Its notes and folders will move one level up.",
      deleteNote: "Delete this note? You cannot undo this.",
      download: "Download for Mac",
      edit: "Edit",
      editFolder: "Edit folder",
      empty: "Create your first note or choose one from the list.",
      export: "Download .md",
      failed: "Something went wrong. Please try again.",
      folder: "Folder",
      invalidTitle: "A title cannot contain [ ] | #.",
      keepMine: "Keep my text",
      loading: "Loading…",
      name: "Name",
      newFolder: "New folder",
      newNote: "New note",
      noFolder: "No folder",
      noteGone: "This note no longer exists.",
      notFound: "Nothing found.",
      notes: "Notes",
      parent: "Inside folder",
      placeholder: "Write in Markdown. Link to a note: [[title]]",
      read: "Read",
      remove: "Delete",
      save: "Save",
      saved: "Saved",
      saveFailed: "Not saved, trying again",
      saving: "Saving…",
      search: "Search notes",
      signOut: "Sign out",
      takeOther: "Use the new text",
      title: "Note title",
      titleExists: "A note with this title already exists.",
      topLevel: "At the top level",
      untitled: "Untitled",
    },
  },
};

/** Returns the text of an API error for the user. */
export function errorText(texts: WorkspaceMessages, code: string): string {
  switch (code) {
    case "invalid_title":
      return texts.invalidTitle;
    case "note_exists":
      return texts.titleExists;
    case "note_not_found":
      return texts.noteGone;
    default:
      return texts.failed;
  }
}
