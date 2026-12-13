// Kopiuje wydania do public/data i buduje index.json, który czyta aplikacja.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { KINDS, listEditions } from './lib.mjs';

const root = process.cwd();
const out = join(root, 'public/data');
rmSync(out, { recursive: true, force: true });
const index = { generatedAt: new Date().toISOString() };

for (const kind of Object.keys(KINDS)) {
  mkdirSync(join(out, kind), { recursive: true });
  index[kind] = listEditions(root, kind).map((ed) => {
    const data = JSON.parse(readFileSync(ed.file, 'utf8'));
    copyFileSync(ed.file, join(out, kind, ed.date + '.json'));
    if (kind === 'prasowka') {
      const items = (data.sections || []).flatMap((s) => s.items || []);
      const lead = items.find((i) => i.lead) || items[0];
      return { date: ed.date, lead: lead ? lead.title : '', count: items.length };
    }
    if (kind === 'wydarzenia') {
      const count = (data.items || []).length;
      return { date: ed.date, until: data.until, summary: data.headline || `${count} wydarzeń w Kielcach i okolicy` };
    }
    const items = data.items || [];
    const streaming = items.filter((i) => i.where !== 'Kino').length;
    return { date: ed.date, validUntil: data.validUntil, summary: data.summary || `${streaming} na streamingu, ${items.length - streaming} w kinach` };
  });
}
writeFileSync(join(out, 'index.json'), JSON.stringify(index));
console.log(`Indeks: prasówka ${index.prasowka.length}, polecajki ${index.polecajki.length}, wydarzenia ${index.wydarzenia.length}`);
