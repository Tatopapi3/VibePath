import PixelSprite from "./PixelSprite";
import { MONSTERS, NINJA, SENSEI } from "./sprites";
import type { DialogueLine } from "@/lib/play/quest";

const label = (l: DialogueLine) => l.name ?? (l.who === "kai" ? "Kai" : l.who === "sensei" ? "Sensei Mei" : l.who[0].toUpperCase() + l.who.slice(1));
const sprite = (who: DialogueLine["who"]) => (who === "kai" ? NINJA : who === "sensei" ? SENSEI : MONSTERS[who]);

/** A short comic-style scene: pixel avatars with speech bubbles. */
export default function StoryPanel({ lines, banner }: { lines: DialogueLine[]; banner?: { title: string; blurb: string } }) {
  return (
    <section aria-label="Story" className="rounded-2xl border border-black/10 dark:border-white/10 bg-gradient-to-b from-violet-500/[0.07] to-transparent p-4">
      {banner && (
        <div className="mb-3 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white px-3 py-2">
          <div className="text-[10px] font-bold uppercase tracking-widest text-white/70">{banner.title}</div>
          <div className="text-xs font-semibold">{banner.blurb}</div>
        </div>
      )}
      <ul className="space-y-3">
        {lines.map((l, i) => {
          const right = l.who === "kai";
          return (
            <li key={i} className={`flex items-end gap-2.5 ${right ? "flex-row-reverse" : ""}`}>
              <PixelSprite sprite={sprite(l.who)} className="w-11 h-11 shrink-0 drop-shadow" label={label(l)} />
              <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-[13px] leading-snug ${right ? "rounded-br-sm bg-violet-500/15 text-gray-800 dark:text-gray-100" : "rounded-bl-sm bg-black/5 dark:bg-white/10 text-gray-800 dark:text-gray-100"}`}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-violet-500 mb-0.5">{label(l)}</div>
                {l.text}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
