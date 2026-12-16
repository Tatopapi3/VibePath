import raw from "./labgames.json";
import type { LabGameDef } from "./labapi";
import type { Lang } from "./quest";

export const LAB_GAMES = raw as unknown as LabGameDef[];
export const labGame = (id: string) => LAB_GAMES.find((g) => g.id === id);
/** Text games only exist in Python. */
export const gamesFor = (lang: Lang) => LAB_GAMES.filter((g) => !!g.code[lang]);
