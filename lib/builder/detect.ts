// Which language page is the best next step for the app the user just built?
export type LearnLang = "html" | "css" | "javascript";

const inline = (code: string, tag: "script" | "style") =>
  [...code.matchAll(new RegExp(`<${tag}(?![^>]*\\bsrc=)[^>]*>([\\s\\S]*?)</${tag}>`, "gi"))].reduce((n, m) => n + m[1].trim().length, 0);

export function detectLearnLang(code: string): { lang: LearnLang; reason: string } {
  const js = inline(code, "script");
  const css = inline(code, "style");
  if (js >= 400) return { lang: "javascript", reason: "your app runs on a good amount of JavaScript" };
  if (css >= 300) return { lang: "css", reason: "your app has its own styling" };
  return { lang: "html", reason: "HTML is where every web app starts" };
}
