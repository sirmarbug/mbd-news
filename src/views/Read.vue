<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import Icon from '../components/Icon.vue';
import { getEdition, sectionColor } from '../data.js';

const route = useRoute();
const edition = ref(null);
const error = ref('');
const big = ref(false);
try { big.value = localStorage.getItem('mbd-big-text') === '1'; } catch {}

const date = computed(() => route.params.date);
const sections = computed(() => edition.value?.sections || []);
const sIdx = computed(() => Math.max(0, sections.value.findIndex((s) => s.id === route.params.section)));
const section = computed(() => sections.value[sIdx.value]);
const i = computed(() => Math.min(Number(route.query.i) || 0, Math.max(0, (section.value?.items?.length || 1) - 1)));
const item = computed(() => section.value?.items?.[i.value]);
const color = computed(() => sectionColor(section.value?.id));

const next = computed(() => {
  if (!section.value) return null;
  if (i.value + 1 < section.value.items.length) return { to: `/prasowka/${date.value}/${section.value.id}?i=${i.value + 1}`, label: 'Następna wiadomość' };
  const ns = sections.value[sIdx.value + 1];
  return ns ? { to: `/prasowka/${date.value}/${ns.id}`, label: `Dalej: ${ns.name}` } : null;
});
const progress = computed(() => {
  const all = sections.value.flatMap((s, si) => s.items.map((_, ii) => `${si}:${ii}`));
  const pos = all.indexOf(`${sIdx.value}:${i.value}`) + 1;
  return all.length ? (pos / all.length) * 100 : 0;
});
const paragraphs = computed(() => (item.value?.summary || '').split(/\n+/).filter(Boolean));

function toggleSize() {
  big.value = !big.value;
  try { localStorage.setItem('mbd-big-text', big.value ? '1' : '0'); } catch {}
}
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
    <div class="progress" aria-hidden="true"><div :style="{ width: progress + '%', background: color }"></div></div>
    <main class="screen" style="gap: 24px; padding-bottom: calc(var(--safe-bottom) + 110px)">
      <div class="topbar">
        <router-link :to="`/prasowka/${date}`" class="icon-btn" aria-label="Wróć do wydania"><Icon name="back" /></router-link>
        <div class="top-actions">
          <button class="icon-btn" style="width: auto; padding: 0 14px; font-weight: 600" :aria-pressed="big" aria-label="Większa czcionka" @click="toggleSize">Aa</button>
          <button class="icon-btn" aria-label="Udostępnij" @click="share"><Icon name="share" /></button>
        </div>
      </div>

      <p v-if="error" class="state" role="alert">{{ error }}</p>

      <template v-if="section && item">
        <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 12px">
          <h1 class="display" style="font-size: 44px; display: flex; align-items: center; gap: 12px">
            <span class="dot" :style="{ width: '14px', height: '14px', borderRadius: '7px', background: color }"></span>{{ section.name }}
          </h1>
          <span style="font-size: 14px; color: var(--muted); white-space: nowrap">{{ i + 1 }} z {{ section.items.length }}</span>
        </div>

        <article class="article" style="display: flex; flex-direction: column; gap: 14px">
          <h2>{{ item.title }}</h2>
          <div class="body" :style="{ fontSize: big ? '20px' : '17px' }">
            <p v-for="(p, k) in paragraphs" :key="k">{{ p }}</p>
          </div>
          <a v-for="src in (item.sources || []).filter((s) => s.url)" :key="src.url" class="source" :href="src.url" target="_blank" rel="noopener">
            <Icon name="external" style="width: 16px; height: 16px" />Źródło: {{ src.name }}
          </a>
        </article>
      </template>
    </main>

    <div class="reader-actions">
      <router-link :to="`/prasowka/${date}`">Spis działów</router-link>
      <router-link v-if="next" class="primary" :to="next.to">{{ next.label }}<Icon name="next" style="width: 18px; height: 18px" /></router-link>
      <router-link v-else class="primary" :to="`/prasowka/${date}`">Koniec wydania</router-link>
    </div>
  </div>
</template>
