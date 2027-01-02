import type { SqlPiece } from "@/lib/sandbox/sql";

/** One SQL result: a table of rows for a SELECT, or a short note for CREATE / INSERT and friends. */
export default function ResultTable({ piece }: { piece: SqlPiece }) {
  if (piece.kind === "note") {
    return <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs text-emerald-200">✓ {piece.text}</p>;
  }
  if (piece.kind === "error") return null;
  return (
    <div data-testid="sql-table" className="overflow-hidden rounded-lg border border-white/10">
      <p className="truncate bg-white/5 px-3 py-1 font-mono text-[11px] text-gray-400" title={piece.sql}>{piece.sql.split("\n")[0]}{piece.sql.includes("\n") ? " …" : ""}</p>
      <div className="max-h-64 overflow-auto">
        <table className="w-full border-collapse text-left font-mono text-xs text-gray-100">
          <thead className="sticky top-0 bg-gray-900"><tr>{piece.cols.map((c, i) => <th key={i} scope="col" className="border-b border-white/10 px-3 py-1.5 font-bold text-violet-300">{c}</th>)}</tr></thead>
          <tbody>
            {piece.rows.length === 0 && <tr><td colSpan={Math.max(1, piece.cols.length)} className="px-3 py-2 text-gray-400">No rows matched.</td></tr>}
            {piece.rows.map((r, i) => <tr key={i} className="odd:bg-white/[0.03]">{r.map((v, j) => <td key={j} className="border-b border-white/5 px-3 py-1.5">{v === null ? <span className="text-gray-500">NULL</span> : String(v)}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
      <p className="bg-white/5 px-3 py-1 text-[11px] text-gray-400">{piece.rows.length} row{piece.rows.length === 1 ? "" : "s"}{piece.more ? " (showing the first 200)" : ""}</p>
    </div>
  );
}
