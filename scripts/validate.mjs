// Sprawdza plik wydania przed pushem: node scripts/validate.mjs content/prasowka/2026-12-14.json
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const SECTION_IDS = ['apple', 'nowe-technologie', 'ai', 'gry-wideo', 'motoryzacja', 'nauka', 'pilka-nozna', 'inne'];
const PLACES = ['Kino', 'Netflix', 'HBO Max', 'Prime Video', 'Apple TV'];
const KINDS = ['Film', 'Serial'];

const file = process.argv[2];
if (!file) { console.error('Podaj ścieżkę pliku.'); process.exit(2); }

const errors = [];
const err = (m) => errors.push(m);
let data;
try { data = JSON.parse(readFileSync(file, 'utf8')); }
catch (e) { console.error(`Błąd: plik nie jest poprawnym JSON-em (${e.message})`); process.exit(1); }

const name = basename(file, '.json');
if (!/^\d{4}-\d{2}-\d{2}$/.test(name)) err('Nazwa pliku musi mieć postać RRRR-MM-DD.json');
if (data.date !== name) err(`Pole "date" (${data.date}) musi być równe nazwie pliku (${name})`);
const isUrl = (u) => typeof u === 'string' && /^https?:\/\/\S+$/.test(u);

if (file.includes('prasowka')) {
  if (!Array.isArray(data.sections) || !data.sections.length) err('Brak działów w "sections"');
  let leads = 0, total = 0;
  for (const [si, s] of (data.sections || []).entries()) {
    if (!SECTION_IDS.includes(s.id)) err(`Dział ${si}: nieznane id "${s.id}" (dozwolone: ${SECTION_IDS.join(', ')})`);
    if (!s.name) err(`Dział ${si}: brak "name"`);
    if (!Array.isArray(s.items) || !s.items.length) err(`Dział "${s.id}": brak wiadomości`);
    for (const [ii, it] of (s.items || []).entries()) {
      total++;
      const at = `Dział "${s.id}", wiadomość ${ii + 1}`;
      if (!it.title) err(`${at}: brak "title"`);
      if (!it.summary) err(`${at}: brak "summary"`);
      if (it.lead) leads++;
      const srcs = (it.sources || []).filter((x) => x && x.name && isUrl(x.url));
      if (!srcs.length) err(`${at}: potrzebne co najmniej jedno źródło z nazwą i adresem http(s)`);
    }
  }
  if (leads > 1) err(`"lead": true ma ${leads} wiadomości, dozwolona jedna`);
  if (!errors.length) console.log(`OK: prasówka ${name}, działów ${data.sections.length}, wiadomości ${total}`);
} else if (file.includes('polecajki')) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.validUntil || '')) err('Brak "validUntil" w postaci RRRR-MM-DD');
  if (!Array.isArray(data.items) || !data.items.length) err('Brak pozycji w "items"');
  const picks = (data.items || []).filter((x) => x.pick).length;
  if (picks > 1) err(`"pick": true ma ${picks} pozycji, dozwolona jedna`);
  for (const [i, it] of (data.items || []).entries()) {
    const at = `Pozycja ${i + 1}`;
    if (!it.title) err(`${at}: brak "title"`);
    if (!PLACES.includes(it.where)) err(`${at}: "where" musi być jednym z: ${PLACES.join(', ')}`);
    if (!KINDS.includes(it.kind)) err(`${at}: "kind" musi być "Film" albo "Serial"`);
    if (!it.why) err(`${at}: brak "why"`);
    if (it.url && !isUrl(it.url)) err(`${at}: "url" musi być adresem http(s) albo pustym tekstem`);
    if (it.filmweb !== undefined) {
      const f = it.filmweb || {};
      if (typeof f.rating !== 'number' || f.rating < 1 || f.rating > 10) err(`${at}: "filmweb.rating" musi być liczbą od 1 do 10`);
      if (f.votes !== undefined && !(Number.isInteger(f.votes) && f.votes >= 0)) err(`${at}: "filmweb.votes" musi być liczbą całkowitą`);
      if (!/^https:\/\/(www\.)?filmweb\.pl\/\S+$/.test(f.url || '')) err(`${at}: "filmweb.url" musi być adresem strony tytułu na filmweb.pl`);
    }
    if (it.image !== undefined && !/^https:\/\/\S+$/.test(it.image)) err(`${at}: "image" musi być adresem https`);
    if (it.trailer !== undefined && !/^[A-Za-z0-9_-]{11}$/.test((it.trailer || {}).youtubeId || '')) err(`${at}: "trailer.youtubeId" musi być 11-znakowym identyfikatorem filmu z YouTube`);
    if (it.description !== undefined && (typeof it.description !== 'string' || !it.description.trim())) err(`${at}: "description" nie może być pusty`);
  }
  if (!errors.length) console.log(`OK: polecajki ${name}, pozycji ${data.items.length}`);
} else {
  err('Plik musi leżeć w content/prasowka/ albo content/polecajki/');
}

if (errors.length) {
  console.error('Błędy:\n- ' + errors.join('\n- '));
  process.exit(1);
}
