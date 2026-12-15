// Tiny pixel-art sprites drawn straight onto a canvas, so the game needs no image assets.
// Every sprite is a 12x12 grid of palette letters ("." is transparent).

export type Sprite = { rows: string[]; palette: Record<string, string> };

export const NINJA: Sprite = {
  rows: [
    "...kkkkkk...",
    "..kkkkkkkk..",
    ".rrrrrrrrrrr",
    "..kssssssk.r",
    "..ksessesk..",
    "..kkkkkkkk..",
    ".kkhkkkkhkk.",
    "kkkkkkkkkkkk",
    "kkrrrrrrrrkk",
    ".kkkkkkkkkk.",
    "..kkk..kkk..",
    "..ggg..ggg..",
  ],
  palette: { k: "#2b3147", h: "#4a5378", r: "#ef3c5d", s: "#f6d3a8", e: "#1a1d2b", g: "#8b93a8" },
};

export const GEM: Sprite = {
  rows: [
    "............",
    "....hhhh....",
    "...hccccg...",
    "..hcccccgg..",
    ".hccwwcccgg.",
    ".hcwwcccccg.",
    "..hcccccgg..",
    "...hcccgg...",
    "....hcgg....",
    ".....gg.....",
    "............",
    "............",
  ],
  palette: { h: "#e0fbff", c: "#35d0f0", g: "#1593b8", w: "#ffffff" },
};

export const RUBY: Sprite = { rows: GEM.rows, palette: { h: "#ffd1d9", c: "#ef3c5d", g: "#a3203c", w: "#ffffff" } };

export const BOMB: Sprite = {
  rows: [
    "......y.....",
    ".....ff.....",
    ".....f......",
    "...kkkkkk...",
    "..kkkkkkkk..",
    ".kkgkkkkkkk.",
    ".kkgkkkkkkk.",
    ".kkkkkkkkkk.",
    ".kkkkkkkkkk.",
    "..kkkkkkkk..",
    "...kkkkkk...",
    "............",
  ],
  palette: { k: "#262b3a", g: "#6b7490", f: "#8b6b3d", y: "#ffd23f" },
};

export const SLIME: Sprite = {
  rows: [
    "............",
    "............",
    "....gggg....",
    "...gggggg...",
    "..gghggggg..",
    ".gghgggggggg",
    ".ggekggekgg.",
    ".gggggggggg.",
    ".ggggmmgggg.",
    "gggggggggggg",
    "dddddddddddd",
    "............",
  ],
  palette: { g: "#59d46a", h: "#b8f5be", e: "#ffffff", k: "#1a1d2b", m: "#1f7a35", d: "#2f9b45" },
};

export const WOLF: Sprite = {
  rows: [
    "..bb....bb..",
    "..bbb..bbb..",
    "..bbbbbbbb..",
    ".bbbbbbbbbb.",
    ".bbyykbyykb.",
    ".bbbbbbbbbb.",
    ".bbbbwwbbbb.",
    "..bbwwwwbb..",
    "..bbwkkwbb..",
    "...bbwwbb...",
    "....bbbb....",
    "............",
  ],
  palette: { b: "#7f8fb3", y: "#ffe066", k: "#1a1d2b", w: "#dfe6f5" },
};

export const GOLEM: Sprite = {
  rows: [
    "............",
    "...iiiiii...",
    "..iccciiii..",
    "..iieiieii..",
    "..iiiiiiii..",
    ".iiiccciiii.",
    "iiiiiiiiiiii",
    "iicciiiicci.",
    "iiiiiiiiiiii",
    ".iiiiiiiiii.",
    ".iiii..iiii.",
    ".dddd..dddd.",
  ],
  palette: { i: "#a9d6f0", c: "#d9f1ff", e: "#1e4fa3", d: "#6fa3c4" },
};

export const ONI: Sprite = {
  rows: [
    ".h........h.",
    ".hh......hh.",
    "..hpppppph..",
    ".pppppppppp.",
    ".pprrppprrp.",
    ".pppppppppp.",
    ".ppwpmmmpwp.",
    "pppppppppppp",
    "pppbbbbbbppp",
    ".pppppppppp.",
    ".ppp....ppp.",
    ".kkk....kkk.",
  ],
  palette: { p: "#5b3a8c", h: "#e8e0ff", r: "#ff3b5c", w: "#ffffff", m: "#1a0f2b", b: "#d4a017", k: "#2a1a45" },
};

export const BAT: Sprite = {
  rows: [
    "b..b....b..b",
    "bb.bb..bb.bb",
    "bbbbbbbbbbbb",
    "bbbybbbbybbb",
    ".bbbkbbkbbb.",
    "..bbbbbbbb..",
    "...bbfbfbb..",
    "....bbbbb...",
    ".....bbb....",
    "............",
    "............",
    "............",
  ],
  palette: { b: "#8e6bd1", y: "#ffe066", k: "#2a1a45", f: "#ffffff" },
};

export const TREANT: Sprite = {
  rows: [
    "..gggggggg..",
    ".gggGgggggg.",
    "gggggggGgggg",
    ".gggggggggg.",
    "..tttttttt..",
    "..tyttttyt..",
    "..tttttttt..",
    "..tttmmttt..",
    "..tttttttt..",
    ".tttt..tttt.",
    "tt.t....t.tt",
    "............",
  ],
  palette: { g: "#3fae4f", G: "#2b8a3a", t: "#7a5230", y: "#ffe066", m: "#2a1a10" },
};

export const MUSHROOM: Sprite = {
  rows: [
    "............",
    "...rrrrrr...",
    "..rrwrrrrr..",
    ".rrrrrrwrrr.",
    ".rwrrrrrrrr.",
    "rrrrrrrrrrrr",
    "..cccccccc..",
    "..ckcccckc..",
    "..cccccccc..",
    "..cccmmccc..",
    "...cccccc...",
    "............",
  ],
  palette: { r: "#d94a4a", w: "#ffffff", c: "#f3e2c0", k: "#2a1a10", m: "#a14a3a" },
};

export const CRYSTAL: Sprite = { rows: GOLEM.rows, palette: { i: "#b184f2", c: "#e6d0ff", e: "#ff4fd8", d: "#7a4fb8" } };

export const DRAGON: Sprite = {
  rows: [
    "h..........h",
    "hh.dddddd.hh",
    ".hddddddddh.",
    "..dyddddyd..",
    "..dddddddd..",
    ".dddddddddd.",
    ".dddwddwddd.",
    "..dddddddd..",
    "..ddmmmmdd..",
    "...dddddd...",
    "..d..dd..d..",
    "............",
  ],
  palette: { d: "#d6455d", h: "#f2e3b3", y: "#ffe066", w: "#ffffff", m: "#4a0f1c" },
};

export const SENSEI: Sprite = {
  rows: [
    "....hhhh....",
    "..hhhhhhhh..",
    ".hhhhhhhhhh.",
    "hhhhhhhhhhhh",
    "..ssssssss..",
    "..sesssses..",
    "..ssssssss..",
    ".wwwwwwwwww.",
    ".wwwwwwwwww.",
    "..wwwwwwww..",
    "...wwwwww...",
    "............",
  ],
  palette: { h: "#d9b25f", s: "#f1c9a0", e: "#2a1a10", w: "#f4f4f8" },
};

export const MONSTERS = { slime: SLIME, wolf: WOLF, golem: GOLEM, oni: ONI, bat: BAT, treant: TREANT, mushroom: MUSHROOM, crystal: CRYSTAL, dragon: DRAGON } as const;
export type MonsterSpriteKey = keyof typeof MONSTERS;

export function drawSprite(ctx: CanvasRenderingContext2D, s: Sprite, x: number, y: number, size: number, flip = false) {
  const u = size / 12;
  for (let r = 0; r < s.rows.length; r++) {
    const row = s.rows[r];
    for (let c = 0; c < row.length; c++) {
      const color = s.palette[row[c]];
      if (!color) continue;
      ctx.fillStyle = color;
      const cx = flip ? 11 - c : c;
      ctx.fillRect(Math.round(x + cx * u), Math.round(y + r * u), Math.ceil(u), Math.ceil(u));
    }
  }
}
