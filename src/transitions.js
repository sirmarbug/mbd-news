// Animacje przejść między ekranami (View Transitions API, iOS 18+ i Chrome).
// Otwarcie artykułu lub szczegółów polecajki wjeżdża z prawej, powrót zjeżdża w prawo,
// a Poprzednia/Następna przesuwa artykuł w lewo lub w prawo. Bez wsparcia przeglądarki – bez animacji.
import { nextTick } from 'vue';

// Głębokość ekranu w zakładce: 0 – ekran główny zakładki, 1 – archiwum, 2 – wydanie z archiwum, 3 – artykuł/szczegóły.
const DEPTH = {
  today: 0, picks: 0, events: 0, settings: 0,
  'prasowka-archive': 1, 'picks-archive': 1, 'events-archive': 1,
  edition: 2, 'picks-edition': 2, 'events-edition': 2,
  read: 3, pick: 3,
};
let hint = null;

// Wywoływane przed przejściem przyciskiem lub strzałką: 'next' albo 'prev'.
export function setNavHint(dir) { hint = dir; }

function direction(to, from) {
  if (to.meta.tab !== from.meta.tab) return 'tab';
  if (to.name === from.name && (to.name === 'read' || to.name === 'pick')) return hint || 'next';
  const a = DEPTH[from.name] ?? 0;
  const b = DEPTH[to.name] ?? 0;
  if (b > a) return 'push';
  if (b < a) return 'pop';
  return to.fullPath === from.fullPath ? null : 'fade';
}

export function installTransitions(router) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let finish = null;

  router.beforeResolve((to, from) => {
    const dir = from.matched.length ? direction(to, from) : null;
    hint = null;
    if (!dir || !document.startViewTransition || reduced.matches) return;
    document.documentElement.dataset.nav = dir;
    return new Promise((resolve) => {
      const vt = document.startViewTransition(() => new Promise((done) => { finish = done; resolve(); }));
      vt.finished.finally(() => { delete document.documentElement.dataset.nav; });
    });
  });

  router.afterEach(async () => {
    if (!finish) return;
    await nextTick();
    window.scrollTo(0, 0);
    const done = finish;
    finish = null;
    done();
  });

  router.onError(() => { finish?.(); finish = null; });
}

// Animowana zmiana filtrów: elementy listy z klasą .vt-item znikają, pojawiają się i płynnie zmieniają miejsce.
export function animateFilter(update) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduced) { update(); return; }
  document.documentElement.dataset.nav = 'filter';
  const vt = document.startViewTransition(async () => { update(); await nextTick(); });
  vt.finished.finally(() => { if (document.documentElement.dataset.nav === 'filter') delete document.documentElement.dataset.nav; });
}

// Unikalna nazwa przejścia dla elementu listy (z tekstu, np. tytułu).
export function vtName(text) {
  let h = 5381;
  for (const ch of String(text)) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
  return 'fi-' + h.toString(36);
}
