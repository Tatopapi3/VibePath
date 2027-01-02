// Builds the page shown in the Sandbox preview from the three small files, plus a console shim that reports
// console.log output and errors to the parent window so they can be shown (and explained) next to the preview.
import { PREVIEW_STORAGE_SHIM } from "@/lib/previewShim";

export const SANDBOX_MSG = "vp-sandbox";
const MARK = "/*vp-js-start*/";

const CONSOLE_SHIM = `<script>
(function () {
  function send(m) { try { parent.postMessage(Object.assign({ __vp: "${SANDBOX_MSG}" }, m), "*"); } catch (e) {} }
  ["log", "info", "warn", "error"].forEach(function (l) {
    var o = console[l];
    console[l] = function () {
      var t = [].slice.call(arguments).map(function (x) { if (typeof x === "string") return x; try { return JSON.stringify(x); } catch (e) { return String(x); } }).join(" ");
      send({ type: "log", level: l, text: t });
      try { o.apply(console, arguments); } catch (e) {}
    };
  });
  window.addEventListener("error", function (e) { send({ type: "error", message: e.message || "Error", line: e.lineno || null }); });
  window.addEventListener("unhandledrejection", function (e) { send({ type: "error", message: String((e.reason && e.reason.message) || e.reason), line: null }); });
})();
</script>`;

export interface WebDoc {
  doc: string;
  /** Subtract this from an error's line number to get the line in the learner's JavaScript. */
  jsLineOffset: number;
}

export function buildWebDoc(f: { html?: string; css?: string; js?: string }): WebDoc {
  const html = f.html ?? "";
  const css = (f.css ?? "").replace(/<\/style/gi, "<\\/style");
  const js = (f.js ?? "").replace(/<\/script/gi, "<\\/script");
  const style = `<style>\n${css}\n</style>`;
  const script = `<script>${MARK}\n${js}\n</script>`;
  const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${PREVIEW_STORAGE_SHIM}${CONSOLE_SHIM}${style}`;

  let doc: string;
  if (/<html[\s>]/i.test(html)) {
    // the learner wrote a whole page: slip the pieces into it
    let d = /<head[\s>]/i.test(html) ? html.replace(/<head([^>]*)>/i, `<head$1>${head}`) : html.replace(/<html([^>]*)>/i, `<html$1><head>${head}</head>`);
    d = /<\/body>/i.test(d) ? d.replace(/<\/body>/i, () => `${script}</body>`) : d + script;
    doc = d;
  } else {
    doc = `<!doctype html><html><head>${head}</head><body>\n${html}\n${script}</body></html>`;
  }
  const at = doc.indexOf(MARK);
  const jsLineOffset = at < 0 ? 0 : doc.slice(0, at).split("\n").length; // the marker's own line; the learner's line 1 is the next one
  return { doc, jsLineOffset };
}

/** The line in the learner's JavaScript for an error the iframe reported (null when it is not in their script). */
export function userJsLine(line: number | null, offset: number, jsLines: number): number | null {
  if (line == null) return null;
  const n = line - offset;
  return n >= 1 && n <= jsLines ? n : null;
}
