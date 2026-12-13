import { Fragment, type ReactNode } from "react";

// Minimal renderer for the lesson text in levels.ts: ``` fences, **bold**, *italic*, `code`.
function inline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) parts.push(<strong key={i++} className="font-bold text-gray-900 dark:text-white">{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("`")) parts.push(<code key={i++} className="px-1 py-0.5 rounded bg-violet-500/10 text-violet-700 dark:text-violet-300 font-mono text-[0.85em]">{tok.slice(1, -1)}</code>);
    else parts.push(<em key={i++}>{tok.slice(1, -1)}</em>);
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default function RichText({ text }: { text: string }) {
  const blocks = text.split(/```\w*\n/);
  // split() on the opening fence leaves "intro", "code```\nrest", ... — handle by walking manually
  const out: ReactNode[] = [];
  const re = /```\w*\n([\s\S]*?)```/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  void blocks;
  const prose = (s: string) =>
    s.split(/\n{2,}/).filter((p) => p.trim()).forEach((p) => out.push(<p key={k++} className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">{inline(p.trim())}</p>));
  while ((m = re.exec(text))) {
    prose(text.slice(last, m.index));
    out.push(
      <pre key={k++} className="rounded-xl bg-gray-900 text-gray-100 text-[12px] leading-relaxed p-3 overflow-x-auto font-mono border border-white/10">
        {m[1].replace(/\n$/, "")}
      </pre>
    );
    last = m.index + m[0].length;
  }
  prose(text.slice(last));
  return (
    <div className="space-y-3">
      {out.map((n, i) => (
        <Fragment key={i}>{n}</Fragment>
      ))}
    </div>
  );
}
