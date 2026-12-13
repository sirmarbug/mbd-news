<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import Icon from '../components/Icon.vue';
import NavBar from '../components/NavBar.vue';
import Rating from '../components/Rating.vue';
import Trailer from '../components/Trailer.vue';
import { getEdition } from '../data.js';

const route = useRoute();
const edition = ref(null);
const error = ref('');
const imageFailed = ref(false);

const date = computed(() => route.params.date);
const item = computed(() => edition.value?.items?.[Number(route.params.i)]);
const backTo = computed(() => `/polecajki/${date.value}`);

watch(date, async () => {
  error.value = '';
  try { edition.value = await getEdition('polecajki', date.value); }
  catch { error.value = 'Nie udało się wczytać polecajek. Sprawdź połączenie i odśwież stronę.'; }
}, { immediate: true });
watch(item, () => { imageFailed.value = false; });
</script>

<template>
  <NavBar :title="item ? item.title : 'Polecajka'" :back="backTo" back-label="Wróć do polecajek" />
  <main class="screen detail" style="gap: 20px">
    <p v-if="error" class="state" role="alert">{{ error }}</p>
    <p v-else-if="edition && !item" class="state">Nie ma takiej pozycji w tym zestawieniu.</p>

    <template v-if="item">
      <div class="detail-head">
        <img v-if="item.image && !imageFailed" class="cover" :src="item.image" :alt="`Okładka: ${item.title}`" referrerpolicy="no-referrer" @error="imageFailed = true" />
        <span v-else class="poster cover" aria-hidden="true">{{ item.title }}</span>
        <div class="detail-meta">
          <h2>{{ item.title }}</h2>
          <p>{{ item.kind }}, {{ item.where }}<template v-if="item.genre">, {{ item.genre }}</template></p>
          <Rating :filmweb="item.filmweb" size="lg" />
        </div>
      </div>

      <Trailer v-if="item.trailer && item.trailer.youtubeId" :youtube-id="item.trailer.youtubeId" :title="item.title" />

      <div class="detail-text">
        <p>{{ item.description || item.why }}</p>
        <p v-if="item.description && item.why" class="why">{{ item.why }}</p>
      </div>

      <div class="detail-actions">
        <a v-if="item.url" class="action primary" :href="item.url" target="_blank" rel="noopener"><Icon name="external" />Przejdź do źródła</a>
        <a v-if="item.filmweb && item.filmweb.url" class="action" :href="item.filmweb.url" target="_blank" rel="noopener"><Icon name="external" />Zobacz na Filmwebie</a>
      </div>
    </template>
  </main>
</template>
