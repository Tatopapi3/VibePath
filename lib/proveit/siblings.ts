import type { SupabaseClient } from "@supabase/supabase-js";
import type { SiblingNode } from "./fallback";

/** The quiz and exercise nodes of this lesson's unit, then (if the unit has too few) of the whole language. */
export async function fetchSiblings(sb: SupabaseClient, unitId: string, langSlug: string | null): Promise<SiblingNode[]> {
  const out: SiblingNode[] = [];
  const own = await sb.from("lessons").select("id, type, title, content_json, unit_id").eq("unit_id", unitId).in("type", ["quiz", "challenge"]);
  if (!own.error && own.data) out.push(...(own.data as SiblingNode[]));
  const questions = out.filter((n) => n.type === "quiz").length;
  if (langSlug && questions < 2) {
    const wide = await sb
      .from("lessons")
      .select("id, type, title, content_json, unit_id, units!inner(languages!inner(slug))")
      .eq("units.languages.slug", langSlug)
      .in("type", ["quiz", "challenge"])
      .limit(60);
    if (!wide.error && wide.data) for (const n of wide.data as unknown as SiblingNode[]) if (!out.some((o) => o.id === n.id)) out.push(n);
  }
  return out;
}

/** Plain text of a lesson's cards, for the generator. */
export function lessonText(content: unknown): string {
  const cards = (content as { cards?: { title?: string; body?: string; code?: string }[] })?.cards;
  if (!Array.isArray(cards)) return "";
  return cards.map((c) => `## ${c.title ?? ""}\n${c.body ?? ""}${c.code ? `\n\`\`\`\n${c.code}\n\`\`\`` : ""}`).join("\n\n");
}
