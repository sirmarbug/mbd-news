// Pobieranie wydań. Pliki leżą w public/data (budowane z content/ przez scripts/build-index.mjs).
const cache = new Map();

async function getJson(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(path, { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(`Nie udało się pobrać ${path} (${r.status})`);
      return r.json();
    }).catch((e) => { cache.delete(path); throw e; }));
  }
  return cache.get(path);
}

export const getIndex = () => getJson('data/index.json');
export const getEdition = (kind, date) => getJson(`data/${kind}/${date}.json`);

const SECTION_COLORS = {
  apple: '#8A94A6', technologie: '#3D5BE0', 'nowe-technologie': '#3D5BE0', ai: '#7B4DE0',
  gry: '#E0475B', 'gry-wideo': '#E0475B', motoryzacja: '#F0A92E', nauka: '#1FA39A',
  pilka: '#2E9E4F', 'pilka-nozna': '#2E9E4F', inne: '#E2B93B',
};
const EVENT_CATEGORIES = {
  miasto: { name: 'Miasto', color: '#3D5BE0' },
  kultura: { name: 'Kultura', color: '#7B4DE0' },
  sport: { name: 'Sport', color: '#2E9E4F' },
  rodzina: { name: 'Dla rodzin', color: '#E0475B' },
  targi: { name: 'Targi', color: '#F0A92E' },
  okolica: { name: 'Okolica', color: '#1FA39A' },
};
export const categoryName = (id) => EVENT_CATEGORIES[id]?.name || id;
export const categoryColor = (id) => EVENT_CATEGORIES[id]?.color || '#8A94A6';

export function sectionColor(id) {
  return SECTION_COLORS[id] || '#8A94A6';
}

const DAY = new Intl.DateTimeFormat('pl-PL', { weekday: 'long', timeZone: 'UTC' });
const DAY_SHORT = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'];
const MONTH_GEN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const MONTH_SHORT = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];

const toDate = (iso) => new Date(iso + 'T00:00:00Z');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const weekday = (iso) => cap(DAY.format(toDate(iso)));
export const weekdayShort = (iso) => DAY_SHORT[toDate(iso).getUTCDay()];
export const dayNum = (iso) => String(toDate(iso).getUTCDate());
export const monthShort = (iso) => MONTH_SHORT[toDate(iso).getUTCMonth()];
export const longDate = (iso) => `${dayNum(iso)} ${MONTH_GEN[toDate(iso).getUTCMonth()]}`;
export function addDays(iso, n) {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
