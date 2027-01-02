/** A read-only, line-numbered view of code, used while the replay types it in. The last line being added is highlighted. */
export default function CodeView({ code, label, highlightLast = false, minHeight = 300 }: { code: string; label: string; highlightLast?: boolean; minHeight?: number }) {
  const lines = code.replace(/\n$/, "").split("\n");
  const has = code.length > 0;
  return (
    <div role="region" aria-label={label} tabIndex={0} className="flex overflow-auto rounded-b-2xl font-mono text-[13px] leading-[1.625] text-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400" style={{ minHeight }}>
      <div aria-hidden className="select-none border-r border-white/5 bg-white/[0.02] py-4 pl-3 pr-2 text-right text-gray-400">
        {(has ? lines : [""]).map((_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <pre className="m-0 min-w-0 flex-1 whitespace-pre-wrap break-words py-4 pl-3 pr-4">
        {has ? lines.map((l, i) => <div key={i} className={highlightLast && i === lines.length - 1 ? "rounded bg-emerald-400/15 text-emerald-100" : ""}>{l || " "}</div>) : <span className="text-gray-500">Nothing here yet…</span>}
      </pre>
    </div>
  );
}
