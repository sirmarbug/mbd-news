// Motyw aplikacji: 'light' (jak „Dziś”) albo 'dark' (jak „Polecajki”). Zapisywany w localStorage.
import { ref, watch } from 'vue';

const KEY = 'mbd-theme';
const COLORS = { light: '#EEF1F7', dark: '#17122B' };

function stored() {
  try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}

export const theme = ref(stored());

function apply(value) {
  document.documentElement.classList.toggle('dark', value === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[value]);
}

apply(theme.value);
watch(theme, (value) => {
  apply(value);
  try { localStorage.setItem(KEY, value); } catch {}
});
