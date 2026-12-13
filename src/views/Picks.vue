<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import Icon from '../components/Icon.vue';
import NavBar from '../components/NavBar.vue';
import { getIndex, getEdition, weekday, longDate } from '../data.js';

const route = useRoute();
const index = ref(null);
const edition = ref(null);
const error = ref('');
const filter = ref('Wszystko');

const date = computed(() => route.params.date || index.value?.polecajki?.[0]?.date);
const isLatest = computed(() => !route.params.date || route.params.date === index.value?.polecajki?.[0]?.date);
const items = computed(() => edition.value?.items || []);
const pick = computed(() => items.value.find((x) => x.pick) || items.value[0]);
const places = computed(() => ['Wszystko', ...new Set(items.value.map((x) => x.where))]);
const visible = computed(() => items.value.filter((x) => x !== pick.value && (filter.value === 'Wszystko' || x.where === filter.value)));
const TAGS = { Kino: 'KINO', Netflix: 'NFX', 'HBO Max': 'HBO', 'Prime Video': 'PRM', 'Apple TV': 'APL', 'Apple TV+': 'APL' };
const tag = (w) => TAGS[w] || w.slice(0, 3).toUpperCase();

watch(() => route.params.date, async () => {
  error.value = '';
  filter.value = 'Wszystko';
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

      <div class="filters" role="group" aria-label="Filtruj według miejsca">
        <button v-for="p in places" :key="p" :aria-pressed="filter === p" @click="filter = p">{{ p }}</button>
      </div>

      <component :is="pick.url ? 'a' : 'div'" v-if="pick && (filter === 'Wszystko' || filter === pick.where)" class="pick" :href="pick.url || undefined" target="_blank" rel="noopener">
        <span class="poster" aria-hidden="true">{{ pick.title }}</span>
        <span class="info">
          <span class="k">Wybór tygodnia</span>
          <span class="t">{{ pick.title }}</span>
          <span class="why">{{ pick.why }}</span>
          <span class="w">{{ pick.kind }}, {{ pick.where }}</span>
        </span>
      </component>

      <div class="titles">
        <component :is="it.url ? 'a' : 'div'" v-for="it in visible" :key="it.title" :class="{ row: !it.url }" :href="it.url || undefined" target="_blank" rel="noopener">
          <span class="tag" aria-hidden="true">{{ tag(it.where) }}</span>
          <span style="display: flex; flex-direction: column; gap: 2px">
            <span class="t">{{ it.title }}</span>
            <span class="m">{{ it.kind }}, {{ it.where }}<template v-if="it.genre">, {{ it.genre }}</template></span>
            <span v-if="it.why" class="m" style="font-family: var(--reading)">{{ it.why }}</span>
          </span>
        </component>
      </div>
    </template>
  </main>
</template>
