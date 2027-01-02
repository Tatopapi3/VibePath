"use client";

import { useState } from "react";
import { HOW_I_STARTED } from "@/content/philosophy";

// A simple picture of what happens when you tap a button in an app: the front end asks, an API carries the request,
// the back end does the work, the database remembers. Choose a part to read what it is. Original artwork.
const NODES = [
  { id: "front", x: 20, label: "Front end", color: "#8b5cf6" },
  { id: "api", x: 200, label: "API", color: "#ec4899" },
  { id: "back", x: 380, label: "Back end", color: "#f59e0b" },
  { id: "data", x: 560, label: "Database", color: "#10b981" },
] as const;

export default function AppParts() {
  const [active, setActive] = useState<string>("front");
  const parts = HOW_I_STARTED.parts;
  const on = (id: string) => active === id;

  return (
    <div data-guide="philosophy-parts">
      <div className="overflow-hidden rounded-3xl border border-black/10 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-gray-900 sm:p-5">
        <svg viewBox="0 0 740 200" role="img" aria-label="You tap a button. The front end asks through an API, the back end does the work, the database remembers, and the answer travels back." className="h-auto w-full">
          <rect x="6" y="6" width="728" height="188" rx="18" fill={on("host") ? "#8b5cf6" : "none"} fillOpacity="0.07" stroke={on("host") ? "#8b5cf6" : "#94a3b8"} strokeOpacity={on("host") ? 1 : 0.45} strokeWidth={on("host") ? 3 : 1.5} strokeDasharray="6 7" />
          <text x="370" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">☁️  Hosting keeps all of this running on the internet</text>
          {NODES.slice(0, -1).map((n, i) => (
            <g key={n.id}>
              <path d={`M${n.x + 140} 104 H${NODES[i + 1].x}`} stroke={n.color} strokeWidth="3.5" strokeLinecap="round" className="vp-ph-flow" />
              <path d={`M${NODES[i + 1].x} 128 H${n.x + 140}`} stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" className="vp-ph-flow" style={{ animationDirection: "reverse" }} />
            </g>
          ))}
          {NODES.map((n) => (
            <g key={n.id} onClick={() => setActive(n.id)} style={{ cursor: "pointer" }}>
              <rect x={n.x} y="64" width="140" height="92" rx="18" fill={on(n.id) ? n.color : "#fff"} stroke={n.color} strokeWidth={on(n.id) ? 4 : 3} className="dark:fill-gray-800" fillOpacity={on(n.id) ? 1 : 0.95} />
              <text x={n.x + 70} y="116" textAnchor="middle" fontSize="16" fontWeight="800" fill={on(n.id) ? "#fff" : "currentColor"} className={on(n.id) ? "" : "fill-gray-800 dark:fill-gray-100"}>{n.label}</text>
            </g>
          ))}
          <text x="90" y="182" textAnchor="middle" fontSize="11" fill="#64748b">what you see</text>
          <text x="270" y="182" textAnchor="middle" fontSize="11" fill="#64748b">messenger</text>
          <text x="450" y="182" textAnchor="middle" fontSize="11" fill="#64748b">the logic</text>
          <text x="630" y="182" textAnchor="middle" fontSize="11" fill="#64748b">the memory</text>
        </svg>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label="The parts of an app">
        {parts.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => setActive(p.id)}
              aria-pressed={on(p.id)}
              data-testid={`part-${p.id}`}
              className={`h-full w-full rounded-2xl border p-4 text-left transition ${on(p.id) ? "border-violet-500 bg-violet-500/10 shadow-md" : "border-black/10 bg-white hover:border-violet-400/60 dark:border-white/10 dark:bg-gray-900"}`}
            >
              <span className="text-2xl" aria-hidden>{p.emoji}</span>
              <span className="mt-1 block text-sm font-black text-gray-900 dark:text-white">{p.name}</span>
              <span className="mt-1 block text-xs leading-relaxed text-gray-600 dark:text-gray-300">{p.what}</span>
              <span className="mt-2 block text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">{p.made}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
