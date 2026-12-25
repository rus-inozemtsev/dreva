/**
 * @see https://codemirror.net/docs/ref/#language.LanguageDescription
 * @see https://codemirror.net/docs/ref/#language.StreamLanguage
 * @see https://github.com/codemirror/legacy-modes#readme
 */
import { cppLanguage } from "@codemirror/lang-cpp";
import { cssLanguage } from "@codemirror/lang-css";
import { goLanguage } from "@codemirror/lang-go";
import { htmlLanguage } from "@codemirror/lang-html";
import { javaLanguage } from "@codemirror/lang-java";
import {
  javascriptLanguage,
  jsxLanguage,
  tsxLanguage,
  typescriptLanguage,
} from "@codemirror/lang-javascript";
import { jsonLanguage } from "@codemirror/lang-json";
import { phpLanguage } from "@codemirror/lang-php";
import { pythonLanguage } from "@codemirror/lang-python";
import { rustLanguage } from "@codemirror/lang-rust";
import { StandardSQL } from "@codemirror/lang-sql";
import { xmlLanguage } from "@codemirror/lang-xml";
import { yamlLanguage } from "@codemirror/lang-yaml";
import {
  type Language,
  LanguageDescription,
  LanguageSupport,
  StreamLanguage,
  type StreamParser,
} from "@codemirror/language";
import {
  csharp,
  dart,
  kotlin,
  objectiveC,
  scala,
} from "@codemirror/legacy-modes/mode/clike";
import { diff } from "@codemirror/legacy-modes/mode/diff";
import { dockerFile } from "@codemirror/legacy-modes/mode/dockerfile";
import { lua } from "@codemirror/legacy-modes/mode/lua";
import { nginx } from "@codemirror/legacy-modes/mode/nginx";
import { powerShell } from "@codemirror/legacy-modes/mode/powershell";
import { properties } from "@codemirror/legacy-modes/mode/properties";
import { ruby } from "@codemirror/legacy-modes/mode/ruby";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import { swift } from "@codemirror/legacy-modes/mode/swift";
import { toml } from "@codemirror/legacy-modes/mode/toml";

/** Describes a language with its other names. */
function describe(name: string, language: Language, alias: string[] = []) {
  return LanguageDescription.of({
    name,
    alias,
    support: new LanguageSupport(language),
  });
}

/** Describes a language that has only a stream parser. */
function describeStream<State>(
  name: string,
  parser: StreamParser<State>,
  alias: string[] = [],
) {
  return describe(name, StreamLanguage.define(parser), alias);
}

/** Languages that are highlighted in the blocks of code. */
export const CODE_LANGUAGES: readonly LanguageDescription[] = [
  describe("javascript", javascriptLanguage, ["js", "mjs", "cjs", "node"]),
  describe("typescript", typescriptLanguage, ["ts", "mts", "cts"]),
  describe("jsx", jsxLanguage),
  describe("tsx", tsxLanguage),
  describe("json", jsonLanguage, ["json5", "jsonc"]),
  describe("html", htmlLanguage, ["htm", "vue", "svelte"]),
  describe("css", cssLanguage, ["scss", "less"]),
  describe("xml", xmlLanguage, ["svg", "plist"]),
  describe("yaml", yamlLanguage, ["yml"]),
  describe("python", pythonLanguage, ["py"]),
  describe("rust", rustLanguage, ["rs"]),
  describe("go", goLanguage, ["golang"]),
  describe("java", javaLanguage),
  describe("cpp", cppLanguage, ["c", "c++", "h", "hpp", "cc"]),
  describe("php", phpLanguage),
  describe("sql", StandardSQL.language, ["postgres", "postgresql", "sqlite"]),
  describeStream("shell", shell, ["bash", "sh", "zsh", "console"]),
  describeStream("swift", swift),
  describeStream("kotlin", kotlin, ["kt"]),
  describeStream("csharp", csharp, ["cs", "c#"]),
  describeStream("objective-c", objectiveC, ["objc"]),
  describeStream("dart", dart),
  describeStream("scala", scala),
  describeStream("ruby", ruby, ["rb"]),
  describeStream("lua", lua),
  describeStream("powershell", powerShell, ["ps1"]),
  describeStream("toml", toml),
  describeStream("ini", properties, ["properties", "env"]),
  describeStream("dockerfile", dockerFile, ["docker"]),
  describeStream("nginx", nginx),
  describeStream("diff", diff, ["patch"]),
];

/** Finds the language by the text after the opening fence of a block. */
export function findCodeLanguage(info: string): Language | null {
  const [name = ""] = info.trim().split(/[\s{,]/, 1);
  return (
    (name &&
      LanguageDescription.matchLanguageName(CODE_LANGUAGES, name, false)
        ?.support?.language) ||
    null
  );
}
