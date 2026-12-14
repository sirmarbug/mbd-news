<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Icon from '../components/Icon.vue';
import NavBar from '../components/NavBar.vue';
import ReaderSheet from '../components/ReaderSheet.vue';
import { setNavHint } from '../transitions.js';
import { readerStyle, readerMargin } from '../readerSettings.js';
import { getEdition, sectionColor } from '../data.js';
import { arrangeSections } from '../sections.js';

const route = useRoute();
const router = useRouter();
const edition = ref(null);
const error = ref('');
const sheetOpen = ref(false);

const date = computed(() => route.params.date);
// Kolejność i widoczność działów jak w Ustawieniach; dział otwarty bezpośrednio pokazujemy nawet, gdy jest ukryty.
const sections = computed(() => {
  const all = edition.value?.sections || [];
  const arranged = arrangeSections(all);
  const current = all.find((s) => s.id === route.params.section);
  return current && !arranged.includes(current) ? [...arranged, current] : arranged;
});
const sIdx = computed(() => Math.max(0, sections.value.findIndex((s) => s.id === route.params.section)));
const section = computed(() => sections.value[sIdx.value]);
const i = computed(() => Math.min(Number(route.query.i) || 0, Math.max(0, (section.value?.items?.length || 1) - 1)));
const item = computed(() => section.value?.items?.[i.value]);
const color = computed(() => sectionColor(section.value?.id));

// Płaska lista wiadomości w kolejności działów z Ustawień; z niej liczymy poprzednią i następną.
const order = computed(() => sections.value.flatMap((sec) => (sec.items || []).map((_, ii) => ({ id: sec.id, ii }))));
const pos = computed(() => order.value.findIndex((x) => x.id === section.value?.id && x.ii === i.value));
const linkFor = (x) => `/prasowka/${date.value}/${x.id}?i=${x.ii}`;
const prev = computed(() => (pos.value > 0 ? linkFor(order.value[pos.value - 1]) : null));
const next = computed(() => (pos.value > -1 && pos.value < order.value.length - 1 ? linkFor(order.value[pos.value + 1]) : null));

// Strzałki ← i → na klawiaturze przełączają poprzednią i następną wiadomość.
function onKey(e) {
  if (sheetOpen.value || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const t = e.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  const to = e.key === 'ArrowLeft' ? prev.value : e.key === 'ArrowRight' ? next.value : null;
  if (!to) return;
  e.preventDefault();
  setNavHint(e.key === 'ArrowLeft' ? 'prev' : 'next');
  router.push(to);
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
const progress = computed(() => (order.value.length ? ((pos.value + 1) / order.value.length) * 100 : 0));
const paragraphs = computed(() => (item.value?.summary || '').split(/\n+/).filter(Boolean));

async function share() {
  const data = { title: item.value?.title, url: location.href };
  if (navigator.share) { try { await navigator.share(data); } catch {} }
  else { try { await navigator.clipboard.writeText(location.href); } catch {} }
}

watch(date, async () => {
  error.value = '';
  try { edition.value = await getEdition('prasowka', date.value); }
  catch { error.value = 'Nie udało się wczytać wydania. Sprawdź połączenie i odśwież stronę.'; }
}, { immediate: true });
</script>

<template>
  <div class="reader">
    <NavBar :title="section ? section.name : 'Wydanie'" :back="`/prasowka/${date}`" back-label="Wróć do wydania">
      <template #right>
        <button class="nav-btn" :aria-expanded="sheetOpen" aria-haspopup="dialog" aria-label="Wygląd tekstu" @click="sheetOpen = true">Aa</button>
        <button class="nav-btn" aria-label="Udostępnij" @click="share"><Icon name="share" /></button>
      </template>
      <template #bottom><div class="progress" aria-hidden="true"><div :style="{ width: progress + '%', background: color }"></div></div></template>
    </NavBar>
    <main class="screen" :style="{ gap: '20px', paddingBottom: 'calc(var(--safe-bottom) + 110px)', paddingLeft: readerMargin() + 'px', paddingRight: readerMargin() + 'px' }">

      <p v-if="error" class="state" role="alert">{{ error }}</p>

      <template v-if="section && item">
        <p style="margin: 0; display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--muted)">
          <span class="dot" :style="{ background: color }"></span>Wiadomość {{ i + 1 }} z {{ section.items.length }}
        </p>

        <article class="article" style="display: flex; flex-direction: column; gap: 14px">
          <h2 :style="{ fontSize: Math.round(readerStyle().fontSize.replace('px', '') * 1.55) + 'px' }">{{ item.title }}</h2>
          <div class="body" :style="readerStyle()">
            <p v-for="(p, k) in paragraphs" :key="k">{{ p }}</p>
          </div>
          <a v-for="src in (item.sources || []).filter((s) => s.url)" :key="src.url" class="source" :href="src.url" target="_blank" rel="noopener">
            <Icon name="external" style="width: 16px; height: 16px" />Źródło: {{ src.name }}
          </a>
        </article>
      </template>
    </main>

    <nav class="reader-actions" aria-label="Wiadomości">
      <router-link v-if="prev" :to="prev" @click="setNavHint('prev')"><Icon name="back" style="width: 18px; height: 18px" />Poprzednia</router-link>
      <span v-else class="disabled" aria-disabled="true"><Icon name="back" style="width: 18px; height: 18px" />Poprzednia</span>
      <router-link v-if="next" class="primary" :to="next" @click="setNavHint('next')">Następna<Icon name="next" style="width: 18px; height: 18px" /></router-link>
      <router-link v-else class="primary" :to="`/prasowka/${date}`">Koniec wydania</router-link>
    </nav>
    <ReaderSheet :open="sheetOpen" @close="sheetOpen = false" />
  </div>
</template>
