import { usageLabel, usageOf } from "@/lib/projects/limits";

/** "2 of 3 projects" with a small bar. Turns amber when one spot is left and rose when full. */
export default function UsageMeter({ used, limit, compact = false }: { used: number; limit: number; compact?: boolean }) {
  const u = usageOf(used, limit);
  const tone = u.atCap ? "bg-rose-500" : u.remaining === 1 ? "bg-amber-500" : "bg-violet-500";
  return (
    <div data-testid="usage-meter" className={compact ? "" : "rounded-xl border border-black/10 dark:border-white/10 px-3 py-2.5"}>
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-gray-600 dark:text-gray-300">
        <span>{usageLabel(u)}</span>
        <span className="font-medium text-gray-600 dark:text-gray-400">{u.atCap ? "Full" : `${u.remaining} left`}</span>
      </div>
      <div className="mt-1.5 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden" role="progressbar" aria-label="Projects used" aria-valuemin={0} aria-valuemax={u.limit} aria-valuenow={Math.min(u.used, u.limit)}>
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${u.pct}%` }} />
      </div>
    </div>
  );
}
