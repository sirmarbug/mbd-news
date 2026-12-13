// Wspólne funkcje dla skryptów: daty w strefie Europe/Warsaw i lista wydań.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

export const KINDS = {
  prasowka: { dir: 'content/prasowka', keepDays: 7 },
  polecajki: { dir: 'content/polecajki', keepDays: 28 },
  wydarzenia: { dir: 'content/wydarzenia', keepDays: 28 },
};

export function todayInWarsaw(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw' }).format(now);
}

export function daysBetween(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
}

export function listEditions(root, kind) {
  const dir = join(root, KINDS[kind].dir);
  let files = [];
  try { files = readdirSync(dir); } catch { return []; }
  return files
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map((f) => ({ date: f.slice(0, 10), file: join(dir, f) }))
    .sort((x, y) => (x.date < y.date ? 1 : -1));
}
