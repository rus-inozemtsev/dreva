import type { IllustrationName } from "@/lib/illustrations";
import type { Locale } from "@/lib/locales";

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
  open: string;
  download: string;
  docs: string;
  languages: string;
  ornament: string;
  features: { illustration: IllustrationName; title: string; text: string }[];
  cookies: { title: string; text: string; more: string; close: string };
  /** Page for an address that does not exist. */
  missing: { title: string; text: string; home: string };
}

/** Texts of the website in each language. */
export const messages: Record<Locale, Messages> = {
  be: {
    title: "Dreva — ваша персанальная база ведаў",
    shortTitle: "Dreva — база ведаў",
    description:
      "Нататкі ў Markdown у браўзеры або ў папцы на камп’ютары: як Obsidian, з папкамі, пошукам і спасылкамі. Без інтэрнэту і акаўнта.",
    headline: "Ваша персанальная база ведаў, як\u00a0Obsidian",
    lead: "Пішыце нататкі ў браўзеры або адкрыйце на Mac папку з файламі Markdown. Інтэрнэт і акаўнт не патрэбныя, а нататкі заўсёды можна забраць файламі.",
    start: "Адкрыць у браўзеры",
    open: "Адкрыць",
    signIn: "Увайсці",
    download: "Спампаваць для Mac",
    docs: "Дакументацыя",
    languages: "Мова",
    ornament: "Вышытае крыжыкам дрэва з карэннем",
    features: [
      {
        illustration: "code",
        title: "Адкрыты код",
        text: "Код праграмы і сэрвісу ляжыць на GitHub па ліцэнзіі PolyForm Strict 1.0.0 з дадатковымі дазволамі.",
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
        text: "Праграма для Mac працуе проста ў вашай папцы. Chrome і Edge таксама ўмеюць адкрыць папку. Файлы .md застаюцца звычайнымі: адкрывайце іх у любым іншым рэдактары.",
      },
      {
        illustration: "devices",
        title: "Бясплатная сінхранізацыя",
        text: "Увайдзіце, і нататкі з браўзера і з Mac будуць аднолькавыя на ўсіх прыладах. Калі змяніць нататку ў двух месцах, застануцца абедзве.",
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
        text: "Нататкі збіраюцца ў табліцу з фільтрамі па ўласцівасцях, тэгах і папках. Файлы .base адкрывае і Obsidian.",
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
  },
  ru: {
    title: "Dreva — ваша персональная база знаний",
    shortTitle: "Dreva — база знаний",
    description:
      "Заметки в Markdown в браузере или в папке на компьютере: как Obsidian, с папками, поиском и ссылками. Без интернета и аккаунта.",
    headline: "Ваша персональная база знаний, как\u00a0Obsidian",
    lead: "Пишите заметки в браузере или откройте на Mac папку с файлами Markdown. Интернет и аккаунт не нужны, а заметки всегда можно забрать файлами.",
    start: "Открыть в браузере",
    open: "Открыть",
    signIn: "Войти",
    download: "Скачать для Mac",
    docs: "Документация",
    languages: "Язык",
    ornament: "Вышитое крестиком дерево с корнями",
    features: [
      {
        illustration: "code",
        title: "Открытый код",
        text: "Код приложения и сервиса лежит на GitHub по лицензии PolyForm Strict 1.0.0 с дополнительными разрешениями.",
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
        text: "Приложение для Mac работает прямо в вашей папке. Chrome и Edge тоже умеют открыть папку. Файлы .md остаются обычными: открывайте их в любом другом редакторе.",
      },
      {
        illustration: "devices",
        title: "Бесплатная синхронизация",
        text: "Войдите, и заметки из браузера и с Mac будут одинаковыми на всех устройствах. Если изменить заметку в двух местах, останутся обе.",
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
        text: "Заметки собираются в таблицу с фильтрами по свойствам, тегам и папкам. Файлы .base открывает и Obsidian.",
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
  },
  en: {
    title: "Dreva — your personal knowledge base",
    shortTitle: "Dreva — knowledge base",
    description:
      "Markdown notes in the browser or in a folder on your computer: like Obsidian, with folders, search and links. No internet or account needed.",
    headline: "Your personal knowledge base, like\u00a0Obsidian",
    lead: "Write in the browser or open a folder with Markdown files on your Mac. No internet or account is needed, and you can always take your notes away as files.",
    start: "Use in the browser",
    open: "Open",
    signIn: "Sign in",
    download: "Download for Mac",
    docs: "Docs",
    languages: "Language",
    ornament: "A cross-stitched tree with roots",
    features: [
      {
        illustration: "code",
        title: "Source available",
        text: "The code of the app and the service is on GitHub under the PolyForm Strict 1.0.0 license with additional permissions.",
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
        text: "The Mac app works right in your folder. Chrome and Edge can open a folder too. The .md files stay plain: open them in any other editor.",
      },
      {
        illustration: "devices",
        title: "Free sync",
        text: "Sign in, and your notes from the browser and the Mac are the same on all your devices. If you edit a note in two places, both versions stay.",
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
        text: "Notes gather in a table with filters by properties, tags and folders. Obsidian opens the .base files too.",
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
  },
};
