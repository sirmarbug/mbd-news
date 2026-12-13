<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import Icon from '../components/Icon.vue';
import NavBar from '../components/NavBar.vue';
import { arrangeSections } from '../sections.js';
import { getIndex, getEdition, sectionColor, weekday, weekdayShort, dayNum, longDate, addDays } from '../data.js';

const route = useRoute();
const index = ref(null);
const edition = ref(null);
const error = ref('');

const latest = computed(() => index.value?.prasowka?.[0]?.date);
const date = computed(() => route.params.date || latest.value);
const isLatest = computed(() => !route.params.date || route.params.date === latest.value);
const available = computed(() => new Set((index.value?.prasowka || []).map((e) => e.date)));

const week = computed(() => {
  if (!latest.value) return [];
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(latest.value, i - 6);
    const r = 4 + i * 1.3;
    return { d, wd: weekdayShort(d), n: dayNum(d), has: available.value.has(d), current: d === date.value, arc: `M${15 - r} 16a${r} ${r} 0 0 1 ${2 * r} 0` };
  });
});

const sections = computed(() => arrangeSections(edition.value?.sections));
const flat = computed(() => sections.value.flatMap((s) =>
  (s.items || []).map((item, i) => ({ ...item, section: s, i }))));
const lead = computed(() => flat.value.find((x) => x.lead) || flat.value[0]);
const rest = computed(() => flat.value.filter((x) => x !== lead.value));

async function load() {
  error.value = '';
  try {
    index.value = await getIndex();
    edition.value = date.value ? await getEdition('prasowka', date.value) : null;
  } catch (e) {
    error.value = 'Nie udało się wczytać wydania. Sprawdź połączenie i odśwież stronę.';
  }
}
watch(() => route.params.date, load, { immediate: true });
</script>

<template>
  <NavBar :title="isLatest ? 'Dziś' : 'Wydanie'" :back="isLatest ? '' : '/archiwum/prasowka'" back-label="Wróć do archiwum">
    <template v-if="isLatest" #left><img class="nav-logo" :src="'favicon.svg'" alt="mbd-news" /></template>
    <template #right><router-link to="/archiwum/prasowka" class="nav-btn" aria-label="Archiwum prasówki"><Icon name="calendar" /></router-link></template>
  </NavBar>
  <main class="screen">

    <p v-if="error" class="state" role="alert">{{ error }}</p>
    <p v-else-if="index && !date" class="state">Pierwsze wydanie pojawi się jutro o 5:00.</p>

    <template v-if="edition">
      <header>
        <h2 class="display" style="font-size: clamp(52px, 16vw, 72px)">{{ weekday(date) }},<br />{{ longDate(date) }}</h2>
        <p class="subtitle">
          Wydanie z 5:00<template v-if="edition.readingMinutes">, czytanie ok. {{ edition.readingMinutes }} min</template>
        </p>
      </header>

      <nav class="week" aria-label="Ostatnie 7 wydań">
        <template v-for="day in week" :key="day.d">
          <router-link v-if="day.has" :to="`/prasowka/${day.d}`" :class="{ current: day.current }" :aria-current="day.current ? 'date' : undefined">
            <span class="wd">{{ day.wd }}</span>
            <svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true">
              <path d="M2 16h26" style="stroke: var(--week-line)" stroke-width="2" stroke-linecap="round" />
              <path :d="day.arc" :style="{ fill: day.current ? 'var(--sun)' : 'var(--week-arc)' }" />
            </svg>
            <span class="n">{{ day.n }}</span>
          </router-link>
          <span v-else class="day empty" :aria-label="`${day.n}: brak wydania`">
            <span class="wd">{{ day.wd }}</span>
            <svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true"><path d="M2 16h26" style="stroke: var(--week-line)" stroke-width="2" stroke-linecap="round" /></svg>
            <span class="n">{{ day.n }}</span>
          </span>
        </template>
      </nav>

      <p v-if="edition.sections?.length && !sections.length" class="state">Wszystkie działy tego wydania są ukryte. Możesz je włączyć w <router-link to="/ustawienia" style="color: var(--accent)">Ustawieniach</router-link>.</p>

      <div class="chips" role="list" aria-label="Działy">
        <router-link v-for="s in sections" :key="s.id" role="listitem" class="chip" :to="`/prasowka/${date}/${s.id}`">
          <span class="dot" :style="{ background: sectionColor(s.id) }"></span>{{ s.name }}
        </router-link>
      </div>

      <router-link v-if="lead" class="lead" :to="`/prasowka/${date}/${lead.section.id}?i=${lead.i}`">
        <span class="label"><span class="dot" :style="{ background: sectionColor(lead.section.id) }"></span>{{ lead.section.name }}, najważniejsze dziś</span>
        <span class="title">{{ lead.title }}</span>
        <span class="summary">{{ lead.summary }}</span>
      </router-link>

      <div class="news">
        <router-link v-for="n in rest" :key="n.section.id + n.i" :to="`/prasowka/${date}/${n.section.id}?i=${n.i}`">
          <span class="dot" :style="{ background: sectionColor(n.section.id) }"></span>
          <span style="display: flex; flex-direction: column; gap: 3px">
            <span class="sec">{{ n.section.name }}</span>
            <span class="t">{{ n.title }}</span>
          </span>
        </router-link>
      </div>
    </template>
  </main>
</template>
