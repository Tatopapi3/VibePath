// Prints every lesson snippet with its real output, so comments like "# 10" can be checked by eye.
import { spawnSync } from "node:child_process";
const f = process.argv[2];
const u = (await import("./units/" + f)).default;
for (const n of u.nodes) if (n.type === "lesson") for (const c of n.cards) if (c.code && c.language === "python" && !c._noRun) {
  const r = spawnSync("python3", ["-I", "-c", c.code], { encoding: "utf8", input: c._stdin || "" });
  console.log(`\n=== ${n.title} / ${c.title}`);
  console.log(c.code.split("\n").filter((l) => /#\s*\S/.test(l) && /print/.test(l)).join("\n"));
  console.log("--- real output:\n" + (r.stdout || r.stderr).trim());
}
