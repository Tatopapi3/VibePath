import type { CheatSheet } from "./types";
import { pythonSheet } from "./python";
import { javascriptSheet } from "./javascript";
import { typescriptSheet } from "./typescript";
import { htmlSheet } from "./html";
import { cssSheet } from "./css";
import { sqlSheet } from "./sql";
import { reactSheet } from "./react";
import { gitSheet } from "./git";

export type { CheatSheet, CheatSection, CheatTable, CheatRow, CheatRun } from "./types";

/** In teaching order. */
export const CHEATSHEETS: CheatSheet[] = [pythonSheet, javascriptSheet, typescriptSheet, htmlSheet, cssSheet, sqlSheet, reactSheet, gitSheet];

export const getCheatSheet = (slug: string) => CHEATSHEETS.find((s) => s.slug === slug);
export const availableSheets = () => CHEATSHEETS.filter((s) => s.sections.length > 0);
