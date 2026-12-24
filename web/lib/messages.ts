import type { IllustrationName } from "@/lib/illustrations";
import type { Locale } from "@/lib/locales";
import type { ShortcutName } from "@/lib/shortcuts";

/** Texts of the notes page. */
interface WorkspaceMessages {
  about: string;
  removeFolder: string;
  emptyTitle: string;
  recent: string;
  account: string;
  backlinks: string;
  cancel: string;
  changedElsewhere: string;
  close: string;
  create: string;
  /** Message about a deletion that can be undone. */
  deleted: string;
  download: string;
  edit: string;
  editFolder: string;
  export: string;
  failed: string;
  folder: string;
  invalidTitle: string;
  keyboard: string;
  keepMine: string;
  loading: string;
  menu: string;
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
  shortcuts: Record<
    ShortcutName | "arrows" | "link" | "submit" | "leaveEditor",
    string
  >;
  signOut: string;
  takeOther: string;
  title: string;
  titleExists: string;
  topLevel: string;
  undo: string;
  untitled: string;
}

/** Texts of the website in one language. */
export interface Messages {
  title: string;
  /** Title for the footer. */
  shortTitle: string;
  description: string;
  headline: string;
  lead: string;
  start: string;
  signIn: string;
  openNotes: string;
  download: string;
  docs: string;
  languages: string;
  ornament: string;
  features: { illustration: IllustrationName; title: string; text: string }[];
  cookies: { title: string; text: string; more: string; close: string };
  /** Page for an address that does not exist. */
  missing: { title: string; text: string; home: string };
  workspace: WorkspaceMessages;
}

/** Texts of the website in each language. */
export const messages: Record<Locale, Messages> = {
  be: {
    title: "Dreva — ваша персанальная база ведаў",
    shortTitle: "Dreva — база ведаў",
    description:
      "Нататкі ў Markdown у папцы на вашым камп’ютары: як Obsidian, з папкамі, пошукам і спасылкамі. Без інтэрнэту і акаўнта.",
    headline: "Ваша персанальная база ведаў, як\u00a0Obsidian",
    lead: "Адкрыйце на Mac любую папку з файламі Markdown і працуйце. Нататкі застаюцца вашымі файламі, а інтэрнэт і акаўнт не патрэбныя.",
    start: "Адкрыць у браўзеры",
    openNotes: "Адкрыць нататкі",
    signIn: "Увайсці",
    download: "Спампаваць для Mac",
    docs: "Дакументацыя",
    languages: "Мова",
    ornament: "Арнамент «Дрэва» з белых крыжыкаў",
    features: [
      {
        illustration: "code",
        title: "Адкрыты код",
        text: "Код праграмы і сэрвісу ляжыць на GitHub па ліцэнзіі Apache 2.0.",
      },
      {
        illustration: "keyboard",
        title: "Усё з клавіятуры",
        text: "Стварыць нататку, знайсці, звязаць і перанесці ў папку можна без мышы. Спіс спалучэнняў адкрываецца праз ?.",
      },
      {
        illustration: "light",
        title: "Мала важыць",
        text: "Праграма для Mac займае 12 МБ на дыску.",
      },
      {
        illustration: "fast",
        title: "Працуе імгненна",
        text: "Пошук па тэксце тысячы нататак займае каля 0,1 секунды. Мералі на Mac з чыпам M4.",
      },
      {
        illustration: "document",
        title: "Нататкі — гэта файлы",
        text: "Праграма працуе проста ў вашай папцы, без інтэрнэту і акаўнта. Файлы .md застаюцца звычайнымі: адкрывайце іх у любым іншым рэдактары.",
      },
      {
        illustration: "devices",
        title: "Бясплатная сінхранізацыя",
        text: "Увайдзіце, уключыце сінхранізацыю, і нататкі ў папцы будуць аднолькавыя на ўсіх вашых прыладах. Калі змяніць нататку ў двух месцах, застануцца абедзве версіі.",
      },
      {
        illustration: "links",
        title: "Спасылкі паміж нататкамі",
        text: "Напішыце [[назву]], і нататкі звязаныя. Пад кожнай відаць, адкуль на яе спасылаюцца. А пошук ідзе па ўсім тэксце.",
      },
      {
        illustration: "quick",
        title: "Хуткі запіс на Mac",
        text: "Націсніце ⌃⌥⌘N у любой праграме і запішыце думку. Яна стане файлам у вашай папцы.",
      },
      {
        illustration: "table",
        title: "Табліцы з нататак",
        text: "На Mac нататкі збіраюцца ў табліцу з фільтрамі па ўласцівасцях, тэгах і папках. Файлы .base адкрывае і Obsidian.",
      },
    ],
    cookies: {
      title: "Паведамленне пра cookie",
      text: "Мы не ставім cookie для рэкламы і аналітыкі. Калі вы ўвойдзеце, браўзер захавае cookie ўваходу, а яшчэ запомніць, што вы закрылі гэта паведамленне.",
      more: "Падрабязней",
      close: "Зразумела",
    },
    missing: {
      title: "Старонка не знойдзена",
      text: "Магчыма, у адрасе памылка або старонкі больш няма.",
      home: "На галоўную",
    },
    workspace: {
      create: "Стварыць",
      deleted: "Выдалена",
      undo: "Вярнуць",
      menu: "Паказаць спіс",
      about: "Пра Dreva",
      removeFolder: "Выдаліць папку",
      emptyTitle: "Тут будуць вашы нататкі",
      recent: "Нядаўнія нататкі",
      account: "Акаўнт",
      backlinks: "Спасылаюцца сюды",
      cancel: "Скасаваць",
      changedElsewhere:
        "Нататка змянілася ў іншым акне. Ваш тэкст яшчэ не захаваны.",
      close: "Закрыць",
      download: "Спампаваць для Mac",
      edit: "Правіць",
      editFolder: "Змяніць папку",
      export: "Спампаваць .md",
      failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
      folder: "Папка",
      invalidTitle: "У назве нельга выкарыстоўваць [ ] | #.",
      keyboard: "Клавішы",
      keepMine: "Пакінуць мой тэкст",
      loading: "Загрузка…",
      name: "Назва",
      newFolder: "Новая папка",
      newNote: "Новая нататка",
      noFolder: "Без папкі",
      noteGone: "Гэтай нататкі больш няма.",
      notFound: "Нічога не знайшлося",
      notes: "Нататкі",
      parent: "Унутры папкі",
      placeholder: "Пішыце ў Markdown. Спасылка на нататку: [[назва]]",
      read: "Чытаць",
      remove: "Выдаліць",
      save: "Захаваць",
      saved: "Захавана",
      saveFailed: "Няма сувязі, захаваем пазней",
      saving: "Захоўваем",
      search: "Пошук",
      shortcuts: {
        search: "Пошук",
        newNote: "Новая нататка",
        toggleEditing: "Правіць або чытаць, змяніць вылучаную папку",
        rename: "Змяніць назву",
        move: "Перанесці ў папку",
        remove: "Выдаліць адкрытую нататку",
        removeSelected: "Выдаліць вылучаную нататку або папку",
        undo: "Вярнуць выдаленае",
        submit: "Захаваць форму",
        newFolder: "Новая папка",
        help: "Гэты спіс",
        arrows: "Рухацца па спісе, адкрываць і закрываць папкі",
        link: "Спасылка на нататку з падказкамі",
        leaveEditor: "Выйсці з тэксту да кнопак",
      },
      signOut: "Выйсці",
      takeOther: "Узяць новы тэкст",
      title: "Назва нататкі",
      titleExists: "Нататка з такой назвай ужо ёсць.",
      topLevel: "На верхнім узроўні",
      untitled: "Без назвы",
    },
  },
  ru: {
    title: "Dreva — ваша персональная база знаний",
    shortTitle: "Dreva — база знаний",
    description:
      "Заметки в Markdown в папке на вашем компьютере: как Obsidian, с папками, поиском и ссылками. Без интернета и аккаунта.",
    headline: "Ваша персональная база знаний, как\u00a0Obsidian",
    lead: "Откройте на Mac любую папку с файлами Markdown и работайте. Заметки остаются вашими файлами, а интернет и аккаунт не нужны.",
    start: "Открыть в браузере",
    openNotes: "Открыть заметки",
    signIn: "Войти",
    download: "Скачать для Mac",
    docs: "Документация",
    languages: "Язык",
    ornament: "Орнамент «Дрэва» из белых крестиков",
    features: [
      {
        illustration: "code",
        title: "Открытый код",
        text: "Код приложения и сервиса лежит на GitHub по лицензии Apache 2.0.",
      },
      {
        illustration: "keyboard",
        title: "Всё с клавиатуры",
        text: "Создать заметку, найти, связать и перенести в папку можно без мыши. Список сочетаний открывается по ?.",
      },
      {
        illustration: "light",
        title: "Мало весит",
        text: "Приложение для Mac занимает 12 МБ на диске.",
      },
      {
        illustration: "fast",
        title: "Работает мгновенно",
        text: "Поиск по тексту тысячи заметок занимает около 0,1 секунды. Измерили на Mac с чипом M4.",
      },
      {
        illustration: "document",
        title: "Заметки — это файлы",
        text: "Приложение работает прямо в вашей папке, без интернета и аккаунта. Файлы .md остаются обычными: открывайте их в любом другом редакторе.",
      },
      {
        illustration: "devices",
        title: "Бесплатная синхронизация",
        text: "Войдите, включите синхронизацию, и заметки в папке будут одинаковыми на всех ваших устройствах. Если изменить заметку в двух местах, останутся обе версии.",
      },
      {
        illustration: "links",
        title: "Ссылки между заметками",
        text: "Напишите [[название]], и заметки связаны. Под каждой видно, откуда на неё ссылаются. А поиск идёт по всему тексту.",
      },
      {
        illustration: "quick",
        title: "Быстрая запись на Mac",
        text: "Нажмите ⌃⌥⌘N в любой программе и запишите мысль. Она станет файлом в вашей папке.",
      },
      {
        illustration: "table",
        title: "Таблицы из заметок",
        text: "На Mac заметки собираются в таблицу с фильтрами по свойствам, тегам и папкам. Файлы .base открывает и Obsidian.",
      },
    ],
    cookies: {
      title: "Сообщение о cookie",
      text: "Мы не ставим cookie для рекламы и аналитики. Если вы войдёте, браузер сохранит cookie входа, а ещё запомнит, что вы закрыли это сообщение.",
      more: "Подробнее",
      close: "Понятно",
    },
    missing: {
      title: "Страница не найдена",
      text: "Возможно, в адресе опечатка или страницы больше нет.",
      home: "На главную",
    },
    workspace: {
      create: "Создать",
      deleted: "Удалено",
      undo: "Вернуть",
      menu: "Показать список",
      about: "О Dreva",
      removeFolder: "Удалить папку",
      emptyTitle: "Здесь будут ваши заметки",
      recent: "Недавние заметки",
      account: "Аккаунт",
      backlinks: "Ссылаются сюда",
      cancel: "Отмена",
      changedElsewhere:
        "Заметка изменилась в другом окне. Ваш текст ещё не сохранён.",
      close: "Закрыть",
      download: "Скачать для Mac",
      edit: "Править",
      editFolder: "Изменить папку",
      export: "Скачать .md",
      failed: "Не получилось. Попробуйте ещё раз.",
      folder: "Папка",
      invalidTitle: "В названии нельзя использовать [ ] | #.",
      keyboard: "Клавиши",
      keepMine: "Оставить мой текст",
      loading: "Загрузка…",
      name: "Название",
      newFolder: "Новая папка",
      newNote: "Новая заметка",
      noFolder: "Без папки",
      noteGone: "Этой заметки больше нет.",
      notFound: "Ничего не нашлось",
      notes: "Заметки",
      parent: "Внутри папки",
      placeholder: "Пишите в Markdown. Ссылка на заметку: [[название]]",
      read: "Читать",
      remove: "Удалить",
      save: "Сохранить",
      saved: "Сохранено",
      saveFailed: "Нет связи, сохраним позже",
      saving: "Сохраняем",
      search: "Поиск",
      shortcuts: {
        search: "Поиск",
        newNote: "Новая заметка",
        toggleEditing: "Править или читать, изменить выбранную папку",
        rename: "Изменить название",
        move: "Перенести в папку",
        remove: "Удалить открытую заметку",
        removeSelected: "Удалить выбранную заметку или папку",
        undo: "Вернуть удалённое",
        submit: "Сохранить форму",
        newFolder: "Новая папка",
        help: "Этот список",
        arrows: "Двигаться по списку, открывать и закрывать папки",
        link: "Ссылка на заметку с подсказками",
        leaveEditor: "Выйти из текста к кнопкам",
      },
      signOut: "Выйти",
      takeOther: "Взять новый текст",
      title: "Название заметки",
      titleExists: "Заметка с таким названием уже есть.",
      topLevel: "На верхнем уровне",
      untitled: "Без названия",
    },
  },
  en: {
    title: "Dreva — your personal knowledge base",
    shortTitle: "Dreva — knowledge base",
    description:
      "Markdown notes in a folder on your computer: like Obsidian, with folders, search and links. No internet or account needed.",
    headline: "Your personal knowledge base, like\u00a0Obsidian",
    lead: "Open any folder with Markdown files on your Mac and work. The notes stay your files, and neither the internet nor an account is needed.",
    start: "Use in the browser",
    openNotes: "Open my notes",
    signIn: "Sign in",
    download: "Download for Mac",
    docs: "Docs",
    languages: "Language",
    ornament: "The “Dreva” ornament: a tree of white cross-stitches",
    features: [
      {
        illustration: "code",
        title: "Open source",
        text: "The code of the app and the service is on GitHub under the Apache 2.0 license.",
      },
      {
        illustration: "keyboard",
        title: "Keyboard friendly",
        text: "Create a note, find it, link it and move it to a folder without a mouse. Press ? to see all shortcuts.",
      },
      {
        illustration: "light",
        title: "Lightweight",
        text: "The Mac app takes 12 MB on disk.",
      },
      {
        illustration: "fast",
        title: "Blazing fast",
        text: "Searching the text of a thousand notes takes about 0.1 seconds. Measured on a Mac with an M4 chip.",
      },
      {
        illustration: "document",
        title: "Your notes are files",
        text: "The app works right in your folder, with no internet and no account. The .md files stay plain: open them in any other editor.",
      },
      {
        illustration: "devices",
        title: "Free sync",
        text: "Sign in, turn on the sync, and the notes in your folder will be the same on all your devices. If you edit a note in two places, both versions stay.",
      },
      {
        illustration: "links",
        title: "Links between notes",
        text: "Write a [[title]] and the notes are linked. Under each note you see what links to it. Search goes through the full text.",
      },
      {
        illustration: "quick",
        title: "Quick capture on a Mac",
        text: "Press ⌃⌥⌘N in any app and write the thought down. It becomes a file in your folder.",
      },
      {
        illustration: "table",
        title: "Tables of notes",
        text: "On a Mac, notes gather in a table with filters by properties, tags and folders. Obsidian opens the .base files too.",
      },
    ],
    cookies: {
      title: "Cookie notice",
      text: "We do not set cookies for ads or analytics. If you sign in, your browser keeps a sign-in cookie. It also remembers that you closed this message.",
      more: "Learn more",
      close: "Got it",
    },
    missing: {
      title: "Page not found",
      text: "The address may have a typo, or the page is gone.",
      home: "Go to the home page",
    },
    workspace: {
      create: "Create",
      deleted: "Deleted",
      undo: "Undo",
      menu: "Show the list",
      about: "About Dreva",
      removeFolder: "Delete folder",
      emptyTitle: "Your notes will be here",
      recent: "Recent notes",
      account: "Account",
      backlinks: "Linked from",
      cancel: "Cancel",
      changedElsewhere:
        "This note was changed in another window. Your text is not saved yet.",
      close: "Close",
      download: "Download for Mac",
      edit: "Edit",
      editFolder: "Edit folder",
      export: "Download .md",
      failed: "Something went wrong. Please try again.",
      folder: "Folder",
      invalidTitle: "A title cannot contain [ ] | #.",
      keyboard: "Keys",
      keepMine: "Keep my text",
      loading: "Loading…",
      name: "Name",
      newFolder: "New folder",
      newNote: "New note",
      noFolder: "No folder",
      noteGone: "This note no longer exists.",
      notFound: "Nothing found",
      notes: "Notes",
      parent: "Inside folder",
      placeholder: "Write in Markdown. Link to a note: [[title]]",
      read: "Read",
      remove: "Delete",
      save: "Save",
      saved: "Saved",
      saveFailed: "No connection, will save later",
      saving: "Saving",
      search: "Search",
      shortcuts: {
        search: "Search",
        newNote: "New note",
        toggleEditing: "Edit or read, or change the selected folder",
        rename: "Rename the note",
        move: "Move to a folder",
        remove: "Delete the open note",
        removeSelected: "Delete the selected note or folder",
        undo: "Undo the deletion",
        submit: "Save a form",
        newFolder: "New folder",
        help: "This list",
        arrows: "Move through the list, open and close folders",
        link: "Link to a note with suggestions",
        leaveEditor: "Leave the text for the buttons",
      },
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
