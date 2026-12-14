// Ustawienia czytania artykułu (jak w Kindle): wielkość liter, odstępy, marginesy, czcionka.
// Zapisywane w localStorage, więc przetrwają zamknięcie i ponowne otwarcie aplikacji.
import { reactive, watch } from 'vue';

const KEY = 'mbd-reader';

export const FONTS = [
  { id: 'literata', label: 'Literata', family: "'Literata', Georgia, serif" },
  { id: 'atkinson', label: 'Atkinson', family: "'Atkinson Hyperlegible', system-ui, sans-serif" },
  { id: 'bricolage', label: 'Bricolage', family: "'Bricolage Grotesque', system-ui, sans-serif" },
  { id: 'system', label: 'Systemowa', family: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
];
export const SIZES = [14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28];
export const LINE_HEIGHTS = [
  { id: 'tight', label: 'Ciasne', value: 1.4 },
  { id: 'normal', label: 'Normalne', value: 1.62 },
  { id: 'loose', label: 'Luźne', value: 1.9 },
];
export const MARGINS = [
  { id: 'narrow', label: 'Wąskie', value: 14 },
  { id: 'normal', label: 'Normalne', value: 22 },
  { id: 'wide', label: 'Szerokie', value: 36 },
];

const DEFAULTS = { size: 17, lineHeight: 'normal', margin: 'normal', font: 'literata' };

function load() {
  const s = { ...DEFAULTS };
  try {
    Object.assign(s, JSON.parse(localStorage.getItem(KEY) || '{}'));
    // Przeniesienie starego przełącznika „większa czcionka”.
    if (!localStorage.getItem(KEY) && localStorage.getItem('mbd-big-text') === '1') s.size = 20;
  } catch {}
  if (!SIZES.includes(s.size)) s.size = DEFAULTS.size;
  if (!LINE_HEIGHTS.some((x) => x.id === s.lineHeight)) s.lineHeight = DEFAULTS.lineHeight;
  if (!MARGINS.some((x) => x.id === s.margin)) s.margin = DEFAULTS.margin;
  if (!FONTS.some((x) => x.id === s.font)) s.font = DEFAULTS.font;
  return s;
}

export const reader = reactive(load());

watch(reader, (v) => {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
}, { deep: true });

export function resetReader() { Object.assign(reader, DEFAULTS); }
export const isDefault = () => Object.keys(DEFAULTS).every((k) => reader[k] === DEFAULTS[k]);

export function readerStyle() {
  return {
    fontSize: reader.size + 'px',
    lineHeight: LINE_HEIGHTS.find((x) => x.id === reader.lineHeight).value,
    fontFamily: FONTS.find((x) => x.id === reader.font).family,
  };
}
export const readerMargin = () => MARGINS.find((x) => x.id === reader.margin).value;
