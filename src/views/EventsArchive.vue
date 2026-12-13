<script setup>
import { ref, onMounted } from 'vue';
import Icon from '../components/Icon.vue';
import NavBar from '../components/NavBar.vue';
import { getIndex, dayNum, monthShort, longDate } from '../data.js';

const list = ref(null);
const error = ref('');
onMounted(async () => {
  try { list.value = (await getIndex()).wydarzenia || []; }
  catch { error.value = 'Nie udało się wczytać archiwum. Sprawdź połączenie i odśwież stronę.'; }
});
</script>

<template>
  <NavBar title="Archiwum wydarzeń" back="/wydarzenia" />
  <main class="screen" style="gap: 18px">
    <p class="subtitle" style="margin: 0; font-size: 14px; line-height: 1.45">Przeglądy z ostatnich 4 tygodni. Nowy w każdą niedzielę wieczorem.</p>
    <p v-if="error" class="state" role="alert">{{ error }}</p>
    <p v-else-if="list && !list.length" class="state">Archiwum jest puste. Pierwszy przegląd pojawi się w niedzielę wieczorem.</p>
    <div class="archive">
      <router-link v-for="(e, k) in list || []" :key="e.date" :to="`/wydarzenia/${e.date}`" :class="{ first: k === 0 }">
        <span class="num"><b>{{ dayNum(e.date) }}</b><small>{{ monthShort(e.date) }}</small></span>
        <span class="txt"><span class="meta">do {{ longDate(e.until || e.date) }}<template v-if="k === 0">, najnowszy</template></span><span>{{ e.summary }}</span></span>
        <Icon name="next" />
      </router-link>
    </div>
  </main>
</template>
