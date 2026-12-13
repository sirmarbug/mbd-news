// Motyw aplikacji: 'system' (zgodnie z ustawieniem urządzenia), 'light' (jak „Dziś”) albo 'dark' (jak „Polecajki”).
// Wybór jest zapisywany w localStorage. Domyślnie: 'system'.
import { ref, watch } from 'vue';

const KEY = 'mbd-theme';
const COLORS = { light: '#EEF1F7', dark: '#17122B' };
const media = window.matchMedia('(prefers-color-scheme: dark)');

function stored() {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch { return 'system'; }
}

export const theme = ref(stored());

function apply() {
  const effective = theme.value === 'system' ? (media.matches ? 'dark' : 'light') : theme.value;
  document.documentElement.classList.toggle('dark', effective === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[effective]);
}

apply();
media.addEventListener('change', apply);
watch(theme, (value) => {
  apply();
  try { localStorage.setItem(KEY, value); } catch {}
});
