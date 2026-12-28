// A tiny syntax highlighter for cheat-sheet code (no dependency). It only needs to look right on short snippets.
export type TokenType = "kw" | "str" | "num" | "com" | "fn" | "attr" | "tag" | "op" | "plain";
export interface Token { t: TokenType; s: string }

const PY_KW = "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield True False None".split(" ");
const PY_BI = "print len range int float str bool list dict set tuple type input open sum min max sorted enumerate zip map filter abs round isinstance super self".split(" ");
const JS_KW = "async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while yield true false null undefined interface type enum implements readonly public private protected abstract declare namespace as is keyof satisfies".split(" ");
const SQL_KW = "select from where and or not in between like is null as order by group having limit offset distinct join inner left right outer full cross on union all insert into values update set delete create table alter drop primary key foreign references unique default check index view with case when then else end exists over partition begin commit rollback count sum avg min max asc desc integer text real numeric varchar boolean date".split(" ");

function build(parts: { re: string; t: TokenType }[]) {
  return { re: new RegExp(parts.map((p) => `(${p.re})`).join("|"), "g"), types: parts.map((p) => p.t) };
}

const PY = build([
  { re: "#[^\\n]*", t: "com" },
  { re: "(?:[rbfRBF]{1,2})?(?:\"\"\"[\\s\\S]*?\"\"\"|'''[\\s\\S]*?'''|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*')", t: "str" },
  { re: "\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b", t: "num" },
  { re: "\\b[A-Za-z_]\\w*(?=\\()", t: "fn" },
  { re: "\\b[A-Za-z_]\\w*\\b", t: "plain" },
]);
const JS = build([
  { re: "//[^\\n]*|/\\*[\\s\\S]*?\\*/", t: "com" },
  { re: "`(?:\\\\.|[^`\\\\])*`|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'", t: "str" },
  { re: "\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?n?\\b", t: "num" },
  { re: "</?[A-Z][\\w.]*|</?[a-z][\\w-]*(?=[\\s>/])", t: "tag" },
  { re: "\\b[A-Za-z_$][\\w$]*(?=\\()", t: "fn" },
  { re: "\\b[A-Za-z_$][\\w$]*\\b", t: "plain" },
]);
const SQL = build([
  { re: "--[^\\n]*", t: "com" },
  { re: "'(?:''|[^'])*'", t: "str" },
  { re: "\\b\\d+(?:\\.\\d+)?\\b", t: "num" },
  { re: "\\b[A-Za-z_]\\w*(?=\\()", t: "fn" },
  { re: "\\b[A-Za-z_]\\w*\\b", t: "plain" },
]);
const CSS = build([
  { re: "/\\*[\\s\\S]*?\\*/", t: "com" },
  { re: "\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'", t: "str" },
  { re: "#[0-9a-fA-F]{3,8}\\b|-?\\d*\\.?\\d+(?:px|rem|em|%|vh|vw|fr|s|ms|deg)?\\b", t: "num" },
  { re: "@[\\w-]+", t: "kw" },
  { re: "--[\\w-]+|[a-z-]+(?=\\s*:)", t: "attr" },
  { re: "[.#:][\\w-]+|[a-z][\\w-]*(?=\\s*[{,>+~])", t: "tag" },
]);
const HTML = build([
  { re: "<!--[\\s\\S]*?-->", t: "com" },
  { re: "\"[^\"]*\"|'[^']*'", t: "str" },
  { re: "</?[a-zA-Z][\\w-]*|/?>|<!DOCTYPE|<!doctype", t: "tag" },
  { re: "[a-zA-Z-:@]+(?==)", t: "attr" },
]);
const GIT = build([
  { re: "#[^\\n]*", t: "com" },
  { re: "\"[^\"]*\"|'[^']*'", t: "str" },
  { re: "--?[A-Za-z][\\w-]*", t: "attr" },
  { re: "\\bgit\\s+[a-z][\\w-]*|\\bgh\\s+[a-z][\\w-]*", t: "kw" },
]);

function tokenize(code: string, g: { re: RegExp; types: TokenType[] }, isKw: (w: string, t: TokenType) => TokenType): Token[] {
  const out: Token[] = [];
  let last = 0;
  g.re.lastIndex = 0;
  for (let m = g.re.exec(code); m; m = g.re.exec(code)) {
    if (m.index > last) out.push({ t: "plain", s: code.slice(last, m.index) });
    const idx = m.slice(1).findIndex((x) => x !== undefined);
    let t = g.types[idx];
    if (t === "plain" || t === "fn") t = isKw(m[0], t);
    out.push({ t, s: m[0] });
    last = m.index + m[0].length;
    if (m[0].length === 0) g.re.lastIndex++;
  }
  if (last < code.length) out.push({ t: "plain", s: code.slice(last) });
  return out;
}

export function highlight(code: string, slug: string): Token[] {
  switch (slug) {
    case "python": {
      const kw = new Set(PY_KW), bi = new Set(PY_BI);
      return tokenize(code, PY, (w, t) => (kw.has(w) ? "kw" : bi.has(w) ? "fn" : t));
    }
    case "javascript": case "typescript": case "react": {
      const kw = new Set(JS_KW);
      return tokenize(code, JS, (w, t) => (kw.has(w) ? "kw" : t));
    }
    case "sql": {
      const kw = new Set(SQL_KW);
      return tokenize(code, SQL, (w, t) => (kw.has(w.toLowerCase()) ? "kw" : t));
    }
    case "css": return tokenize(code, CSS, (_w, t) => t);
    case "html": return tokenize(code, HTML, (_w, t) => t);
    case "git": return tokenize(code, GIT, (_w, t) => t);
    default: return [{ t: "plain", s: code }];
  }
}

export const TOKEN_CLASS: Record<TokenType, string> = {
  kw: "text-fuchsia-300",
  str: "text-emerald-300",
  num: "text-amber-300",
  com: "text-gray-500 italic",
  fn: "text-sky-300",
  attr: "text-cyan-300",
  tag: "text-rose-300",
  op: "text-gray-300",
  plain: "text-gray-100",
};
