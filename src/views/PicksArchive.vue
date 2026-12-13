<script setup>
import { ref, onMounted } from 'vue';
import Icon from '../components/Icon.vue';
import BackButton from '../components/BackButton.vue';
import { getIndex, weekday, dayNum, monthShort } from '../data.js';

const list = ref(null);
const error = ref('');
onMounted(async () => {
  try { list.value = (await getIndex()).polecajki; }
  catch { error.value = 'Nie udało się wczytać archiwum. Sprawdź połączenie i odśwież stronę.'; }
});
</script>

<template>
  <main class="screen" style="gap: 18px">
    <BackButton to="/polecajki" label="Polecajki" />
    <header>
      <h1 class="display" style="font-size: 44px">Archiwum polecajek</h1>
      <p class="subtitle" style="font-size: 14px; line-height: 1.45">Zestawienia z ostatnich 4 tygodni. Nowe w każdy piątek o 16:00.</p>
    </header>
    <p v-if="error" class="state" role="alert">{{ error }}</p>
    <p v-else-if="list && !list.length" class="state">Archiwum jest puste. Pierwsze polecajki pojawią się w piątek o 16:00.</p>
    <div class="archive">
      <router-link v-for="(e, k) in list || []" :key="e.date" :to="`/polecajki/${e.date}`" :class="{ first: k === 0 }">
        <span class="num"><b>{{ dayNum(e.date) }}</b><small>{{ monthShort(e.date) }}</small></span>
        <span class="txt"><span class="meta">{{ weekday(e.date) }}<template v-if="k === 0">, najnowsze</template></span><span>{{ e.summary }}</span></span>
        <Icon name="next" />
      </router-link>
    </div>
  </main>
</template>
