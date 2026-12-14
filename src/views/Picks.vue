<script setup>
import { ref, reactive, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import Icon from '../components/Icon.vue';
import NavBar from '../components/NavBar.vue';
import Rating from '../components/Rating.vue';
import { animateFilter, vtName } from '../transitions.js';
import { getIndex, getEdition, weekday, longDate } from '../data.js';

const route = useRoute();
const index = ref(null);
const edition = ref(null);
const error = ref('');
const filter = ref('Wszystko');
const type = ref('all');
const failed = reactive({});

const date = computed(() => route.params.date || index.value?.polecajki?.[0]?.date);
const isLatest = computed(() => !route.params.date || route.params.date === index.value?.polecajki?.[0]?.date);
const items = computed(() => edition.value?.items || []);
const pick = computed(() => items.value.find((x) => x.pick) || items.value[0]);
// Rodzaj: Filmy (streaming), Seriale, Kino. Platformy pokazujemy tylko te, które są w wybranym rodzaju.
const TYPES = [
  { id: 'all', label: 'Wszystko' },
  { id: 'film', label: 'Filmy' },
  { id: 'serial', label: 'Seriale' },
  { id: 'kino', label: 'Kino' },
];
const isType = (x, t) => t === 'all'
  || (t === 'kino' && x.where === 'Kino')
  || (t === 'film' && x.kind === 'Film' && x.where !== 'Kino')
  || (t === 'serial' && x.kind === 'Serial');
const matchesType = (x) => isType(x, type.value);
const types = computed(() => TYPES.filter((t) => items.value.some((x) => isType(x, t.id))));
const ofType = computed(() => items.value.filter(matchesType));
const places = computed(() => ['Wszystko', ...new Set(ofType.value.map((x) => x.where))]);
const matches = (x) => matchesType(x) && (filter.value === 'Wszystko' || x.where === filter.value);
function pickType(id) { animateFilter(() => { type.value = id; filter.value = 'Wszystko'; }); }
function pickPlace(p) { animateFilter(() => { filter.value = p; }); }
// Sortowanie po ocenie z Filmwebu malejąco; przy równej ocenie wyżej tytuł z większą liczbą ocen.
// Pozycje bez oceny trafiają na koniec, w kolejności z zestawienia.
const rating = (x) => (x.filmweb && typeof x.filmweb.rating === 'number' ? x.filmweb.rating : -1);
const visible = computed(() => items.value
  .filter((x) => x !== pick.value && matches(x))
  .map((x, i) => ({ x, i }))
  .sort((a, b) => rating(b.x) - rating(a.x) || (b.x.filmweb?.votes || 0) - (a.x.filmweb?.votes || 0) || a.i - b.i)
  .map(({ x }) => x));
const TAGS = { Kino: 'KINO', Netflix: 'NFX', 'HBO Max': 'HBO', 'Prime Video': 'PRM', 'Apple TV': 'APL', 'Apple TV+': 'APL' };
const linkTo = (it) => `/polecajki/${date.value}/${items.value.indexOf(it)}`;
const tag = (w) => TAGS[w] || w.slice(0, 3).toUpperCase();

watch(() => route.params.date, async () => {
  error.value = '';
  filter.value = 'Wszystko';
  type.value = 'all';
  try {
    index.value = await getIndex();
    edition.value = date.value ? await getEdition('polecajki', date.value) : null;
  } catch { error.value = 'Nie udało się wczytać polecajek. Sprawdź połączenie i odśwież stronę.'; }
}, { immediate: true });
</script>

<template>
  <NavBar :title="isLatest ? 'Polecajki' : 'Zestawienie'" :back="isLatest ? '' : '/archiwum/polecajki'" back-label="Wróć do archiwum">
    <template #right><router-link to="/archiwum/polecajki" class="nav-btn" aria-label="Archiwum polecajek"><Icon name="calendar" /></router-link></template>
  </NavBar>
  <main class="screen" style="gap: 20px">

    <p v-if="error" class="state" role="alert">{{ error }}</p>
    <p v-else-if="index && !date" class="state">Pierwsze polecajki pojawią się w piątek o 16:00.</p>

    <template v-if="edition">
      <header>
        <h2 class="display" style="font-size: clamp(48px, 14vw, 64px)">Na weekend</h2>
        <p class="subtitle">Wszystko dostępne najpóźniej do: {{ weekday(edition.validUntil || date).toLowerCase() }}, {{ longDate(edition.validUntil || date) }}</p>
      </header>

      <div class="segmented" role="group" aria-label="Rodzaj">
        <button v-for="t in types" :key="t.id" type="button" :aria-pressed="type === t.id" @click="pickType(t.id)">{{ t.label }}</button>
      </div>

      <div v-if="places.length > 2" class="filters" role="group" aria-label="Filtruj według platformy">
        <button v-for="p in places" :key="p" :aria-pressed="filter === p" @click="pickPlace(p)">{{ p }}</button>
      </div>

      <router-link v-if="pick && matches(pick)" class="pick vt-item" :style="{ '--vtn': vtName('pick') }" :to="linkTo(pick)">
        <img v-if="pick.image && !failed[pick.title]" class="poster-img" :src="pick.image" alt="" referrerpolicy="no-referrer" @error="failed[pick.title] = true" />
        <span v-else class="poster" aria-hidden="true">{{ pick.title }}</span>
        <span class="info">
          <span class="k">Wybór tygodnia</span>
          <span class="t">{{ pick.title }}</span>
          <Rating :filmweb="pick.filmweb" />
          <span class="why">{{ pick.why }}</span>
          <span class="w">{{ pick.kind }}, {{ pick.where }}</span>
        </span>
      </router-link>

      <p v-if="!visible.length && !(pick && matches(pick))" class="state vt-item" :style="{ '--vtn': vtName('empty') }">Brak pozycji dla wybranych filtrów.</p>

      <div class="titles">
        <router-link v-for="it in visible" :key="it.title" class="vt-item" :style="{ '--vtn': vtName(it.title) }" :to="linkTo(it)">
          <img v-if="it.image && !failed[it.title]" class="thumb" :src="it.image" alt="" loading="lazy" referrerpolicy="no-referrer" @error="failed[it.title] = true" />
          <span v-else class="tag" aria-hidden="true">{{ tag(it.where) }}</span>
          <span style="display: flex; flex-direction: column; gap: 3px; min-width: 0">
            <span class="t">{{ it.title }}</span>
            <span class="m">{{ it.kind }}, {{ it.where }}<template v-if="it.genre">, {{ it.genre }}</template></span>
            <Rating :filmweb="it.filmweb" />
            <span v-if="it.why" class="m" style="font-family: var(--reading)">{{ it.why }}</span>
          </span>
          <Icon name="next" class="chev" />
        </router-link>
      </div>
    </template>
  </main>
</template>
