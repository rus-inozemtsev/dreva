import type { Locale } from "@/lib/locales";

/** Texts of the website in one language. */
export interface Messages {
  title: string;
  description: string;
  headline: string;
  lead: string;
  languages: string;
  ornament: string;
  features: { title: string; text: string }[];
  waitlist: {
    email: string;
    join: string;
    joined: string;
    invalid: string;
    tooOften: string;
    failed: string;
  };
}

/** Texts of the website in each language. */
export const messages: Record<Locale, Messages> = {
  be: {
    title: "Dreva — нататкі, звязаныя паміж сабой",
    description:
      "Нататкі ў Markdown з папкамі, пошукам і спасылкамі адна на адну.",
    headline: "Нататкі, якія растуць разам з\u00a0думкамі",
    lead: "Пішыце ў Markdown, раскладвайце па папках і звязвайце нататкі спасылкамі. З асобных запісаў вырастае дрэва ведаў.",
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
        text: "Адно спалучэнне клавіш, і думка ўжо ў нататках.",
      },
      {
        title: "Лёгка знайсці",
        text: "Папкі ўнутры папак і пошук па ўсім тэксце.",
      },
    ],
    waitlist: {
      email: "Ваша пошта",
      join: "Паведаміць мне",
      joined: "Дзякуй! Напішам, калі Dreva будзе гатовая.",
      invalid: "Праверце адрас пошты.",
      tooOften: "Занадта шмат спроб. Паспрабуйце пазней.",
      failed: "Не атрымалася. Паспрабуйце яшчэ раз.",
    },
  },
  ru: {
    title: "Dreva — заметки, связанные между собой",
    description:
      "Заметки в Markdown с папками, поиском и ссылками друг на друга.",
    headline: "Заметки, которые растут вместе с\u00a0мыслями",
    lead: "Пишите в Markdown, раскладывайте по папкам и связывайте заметки ссылками. Из отдельных записей вырастает дерево знаний.",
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
        text: "Одно сочетание клавиш, и мысль уже в заметках.",
      },
      {
        title: "Легко найти",
        text: "Папки внутри папок и поиск по всему тексту.",
      },
    ],
    waitlist: {
      email: "Ваша почта",
      join: "Сообщить мне",
      joined: "Спасибо! Напишем, когда Dreva будет готова.",
      invalid: "Проверьте адрес почты.",
      tooOften: "Слишком много попыток. Попробуйте позже.",
      failed: "Не получилось. Попробуйте ещё раз.",
    },
  },
  en: {
    title: "Dreva — notes that link to each other",
    description:
      "Markdown notes with folders, search and links from one note to another.",
    headline: "Notes that grow with your\u00a0thoughts",
    lead: "Write in Markdown, sort notes into folders and link them together. Separate notes grow into a tree of knowledge.",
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
        text: "One shortcut, and the thought is in your notes.",
      },
      {
        title: "Easy to find",
        text: "Folders inside folders, and search through the full text.",
      },
    ],
    waitlist: {
      email: "Your email",
      join: "Notify me",
      joined: "Thank you! We will write when Dreva is ready.",
      invalid: "Check the email address.",
      tooOften: "Too many attempts. Please try again later.",
      failed: "Something went wrong. Please try again.",
    },
  },
};
