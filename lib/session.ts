import { isBirth } from "./birth-guard";
import { parseChart } from "./chart";
import type { Birth, Chart } from "./types";

export type RecordData = { birth: Birth; chart: Chart };
type SavedSession = { birth: Birth; chart: Chart | null };
let current: RecordData | null = null;
const key = "tinh-ban:phien:v1";

export function remember(v: RecordData) {
  current = v;
  try {
    sessionStorage.setItem(key, JSON.stringify(v));
  } catch {
    // A failed write must not restore another person's older chart on reload.
    try {
      sessionStorage.removeItem(key);
    } catch {
      // The current tab still has its in-memory copy.
    }
  }
}

export function recall(): SavedSession | null {
  if (current) return current;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (!isBirth(saved?.birth)) return null;
    // Before theme readings were added, saved charts contained just the board.
    const chart = parseChart({ themes: [], ...saved.chart }, saved.birth);
    return { birth: saved.birth, chart };
  } catch {
    return null;
  }
}
