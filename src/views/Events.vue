<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import Icon from '../components/Icon.vue';
import { animateFilter, vtName } from '../transitions.js';
import NavBar from '../components/NavBar.vue';
import { getIndex, getEdition, weekday, longDate, dayNum, monthShort, addDays, categoryName, categoryColor } from '../data.js';

const route = useRoute();
const index = ref(null);
const edition = ref(null);
const error = ref('');
const filter = ref('wszystko');

const latest = computed(() => index.value?.wydarzenia?.[0]?.date);
const date = computed(() => route.params.date || latest.value);
const isLatest = computed(() => !route.params.date || route.params.date === latest.value);

const items = computed(() => edition.value?.items || []);
const categories = computed(() => [...new Set(items.value.map((x) => x.category))]);
const matches = (x) => filter.value === 'wszystko' || x.category === filter.value;
const pick = computed(() => items.value.find((x) => x.pick));
const isLong = (x) => x.end && x.end !== x.start;
const allWeek = computed(() => items.value.filter((x) => isLong(x) && x !== pick.value && matches(x)));

const days = computed(() => {
  if (!edition.value) return [];
  const out = [];
  for (let d = edition.value.date; d <= edition.value.until; d = addDays(d, 1)) {
    const list = items.value
      .filter((x) => !isLong(x) && x.start === d && x !== pick.value && matches(x))
      .sort((a, b) => (a.time || '99').localeCompare(b.time || '99', 'pl', { numeric: true }));
    if (list.length) out.push({ d, list });
  }
  return out;
});
const next = computed(() => (edition.value?.next || []).filter(matches));

const range = (x) => (isLong(x) ? `${dayNum(x.start)} ${monthShort(x.start)} – ${dayNum(x.end)} ${monthShort(x.end)}` : '');
const weekLabel = computed(() => edition.value ? `${dayNum(edition.value.date)} ${monthShort(edition.value.date)} – ${longDate(edition.value.until)}` : '');
const where = (x) => [x.place, x.town && x.town !== 'Kielce' ? x.town : ''].filter(Boolean).join(', ');

watch(() => route.params.date, async () => {
  error.value = '';
  filter.value = 'wszystko';
  try {
    index.value = await getIndex();
    edition.value = date.value ? await getEdition('wydarzenia', date.value) : null;
  } catch { error.value = 'Nie udało się wczytać wydarzeń. Sprawdź połączenie i odśwież stronę.'; }
}, { immediate: true });
</script>

<template>
  <NavBar :title="isLatest ? 'Wydarzenia' : 'Tydzień'" :back="isLatest ? '' : '/archiwum/wydarzenia'" back-label="Wróć do archiwum">
    <template #right><router-link to="/archiwum/wydarzenia" class="nav-btn" aria-label="Archiwum wydarzeń"><Icon name="calendar" /></router-link></template>
  </NavBar>
  <main class="screen" style="gap: 20px">

    <p v-if="error" class="state" role="alert">{{ error }}</p>
    <p v-else-if="index && !date" class="state">Pierwszy przegląd wydarzeń pojawi się w niedzielę wieczorem.</p>

    <template v-if="edition">
      <header>
        <h2 class="display" style="font-size: clamp(48px, 14vw, 64px)">W Kielcach</h2>
        <p class="subtitle">{{ weekLabel }}<template v-if="edition.headline">. {{ edition.headline }}</template></p>
      </header>

      <div v-if="categories.length > 1" class="filters" role="group" aria-label="Filtruj według kategorii">
        <button :aria-pressed="filter === 'wszystko'" @click="animateFilter(() => { filter = 'wszystko'; })">Wszystko</button>
        <button v-for="c in categories" :key="c" :aria-pressed="filter === c" @click="animateFilter(() => { filter = c; })">{{ categoryName(c) }}</button>
      </div>

      <component :is="pick.url ? 'a' : 'div'" v-if="pick && matches(pick)" class="lead vt-item" :style="{ '--vtn': vtName('ev-pick') }" :href="pick.url" target="_blank" rel="noopener">
        <span class="label"><span class="dot" :style="{ background: categoryColor(pick.category) }"></span>Wybór tygodnia</span>
        <span class="title">{{ pick.title }}</span>
        <span class="ev-when">{{ isLong(pick) ? range(pick) : `${weekday(pick.start)}, ${longDate(pick.start)}` }}<template v-if="pick.time">, {{ pick.time }}</template> · {{ where(pick) }}</span>
        <span v-if="pick.description" class="summary">{{ pick.description }}</span>
      </component>

      <section v-if="allWeek.length" class="ev-group" aria-labelledby="ev-week">
        <h3 id="ev-week" class="vt-item" :style="{ '--vtn': vtName('h-week') }">Przez cały tydzień</h3>
        <component :is="x.url ? 'a' : 'div'" v-for="x in allWeek" :key="x.title" class="ev vt-item" :style="{ '--vtn': vtName('w-' + x.title) }" :href="x.url" target="_blank" rel="noopener">
          <span class="ev-time multi">{{ range(x) }}</span>
          <span class="ev-body">
            <span class="ev-cat"><span class="dot" :style="{ background: categoryColor(x.category) }"></span>{{ categoryName(x.category) }}</span>
            <span class="t">{{ x.title }}</span>
            <span class="m">{{ where(x) }}<template v-if="x.time">, {{ x.time }}</template><template v-if="x.price"> · {{ x.price }}</template></span>
            <span v-if="x.description" class="d">{{ x.description }}</span>
          </span>
          <Icon v-if="x.url" name="external" class="chev" />
        </component>
      </section>

      <section v-for="day in days" :key="day.d" class="ev-group" :aria-label="`${weekday(day.d)}, ${longDate(day.d)}`">
        <h3 class="vt-item" :style="{ '--vtn': vtName('h-' + day.d) }">{{ weekday(day.d) }}, {{ longDate(day.d) }}</h3>
        <component :is="x.url ? 'a' : 'div'" v-for="x in day.list" :key="x.title" class="ev vt-item" :style="{ '--vtn': vtName('d-' + day.d + x.title) }" :href="x.url" target="_blank" rel="noopener">
          <span class="ev-time">{{ x.time ? x.time.split('–')[0] : '—' }}</span>
          <span class="ev-body">
            <span class="ev-cat"><span class="dot" :style="{ background: categoryColor(x.category) }"></span>{{ categoryName(x.category) }}</span>
            <span class="t">{{ x.title }}</span>
            <span class="m">{{ where(x) }}<template v-if="x.time && x.time.includes('–')">, {{ x.time }}</template><template v-if="x.price"> · {{ x.price }}</template></span>
            <span v-if="x.description" class="d">{{ x.description }}</span>
          </span>
          <Icon v-if="x.url" name="external" class="chev" />
        </component>
      </section>

      <p v-if="!pick && !allWeek.length && !days.length" class="state vt-item" :style="{ '--vtn': vtName('ev-empty') }">Brak wydarzeń w tej kategorii.</p>

      <section v-if="next.length" class="ev-group" aria-labelledby="ev-next">
        <h3 id="ev-next" class="vt-item" :style="{ '--vtn': vtName('h-next') }">Zaraz potem</h3>
        <component :is="x.url ? 'a' : 'div'" v-for="x in next" :key="x.title" class="ev vt-item" :style="{ '--vtn': vtName('n-' + x.title) }" :href="x.url" target="_blank" rel="noopener">
          <span class="ev-time multi">{{ isLong(x) ? range(x) : `${dayNum(x.start)} ${monthShort(x.start)}` }}</span>
          <span class="ev-body">
            <span class="t">{{ x.title }}</span>
            <span class="m">{{ where(x) }}<template v-if="x.time">, {{ x.time }}</template></span>
          </span>
          <Icon v-if="x.url" name="external" class="chev" />
        </component>
      </section>

      <details v-if="edition.sources?.length" class="ev-sources vt-item" :style="{ '--vtn': vtName('ev-sources') }">
        <summary>Źródła ({{ edition.sources.length }})</summary>
        <a v-for="s in edition.sources" :key="s.url" :href="s.url" target="_blank" rel="noopener">{{ s.name }}</a>
      </details>
    </template>
  </main>
</template>
