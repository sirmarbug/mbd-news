// Ustawienia działów Codziennika: kolejność i widoczność, zapisywane w localStorage.
import { ref, watch } from 'vue';

export const ALL_SECTIONS = [
  { id: 'apple', name: 'Apple' },
  { id: 'nowe-technologie', name: 'Nowe technologie' },
  { id: 'ai', name: 'Sztuczna inteligencja' },
  { id: 'gry-wideo', name: 'Gry wideo' },
  { id: 'motoryzacja', name: 'Motoryzacja' },
  { id: 'nauka', name: 'Nauka' },
  { id: 'pilka-nozna', name: 'Piłka nożna' },
  { id: 'inne', name: 'Inne, dobre wieści' },
];

const KEY = 'mbd-sections';
const defaults = () => ALL_SECTIONS.map((s) => ({ id: s.id, visible: true }));

function load() {
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch {}
  const known = new Set(ALL_SECTIONS.map((s) => s.id));
  const list = (Array.isArray(saved) ? saved : []).filter((s) => s && known.has(s.id)).map((s) => ({ id: s.id, visible: s.visible !== false }));
  for (const s of ALL_SECTIONS) if (!list.some((x) => x.id === s.id)) list.push({ id: s.id, visible: true });
  return list;
}

export const sectionPrefs = ref(load());

watch(sectionPrefs, (value) => {
  try { localStorage.setItem(KEY, JSON.stringify(value)); } catch {}
}, { deep: true });

export function resetSections() { sectionPrefs.value = defaults(); }

export const sectionName = (id) => ALL_SECTIONS.find((s) => s.id === id)?.name || id;

// Zwraca działy wydania w kolejności użytkownika, bez ukrytych. Nieznane działy trafiają na koniec.
export function arrangeSections(sections = []) {
  const order = sectionPrefs.value.map((p) => p.id);
  const hidden = new Set(sectionPrefs.value.filter((p) => !p.visible).map((p) => p.id));
  const rank = (id) => { const i = order.indexOf(id); return i === -1 ? order.length : i; };
  return sections.filter((s) => !hidden.has(s.id)).slice().sort((a, b) => rank(a.id) - rank(b.id));
}
