<script setup>
// Ocena z Filmwebu: gwiazdka, wynik z przecinkiem i podpis źródła.
const props = defineProps({ filmweb: { type: Object, default: null }, size: { type: String, default: 'sm' } });
const fmt = (n) => Number(n).toFixed(1).replace('.', ',');
const votes = (n) => (n >= 1000 ? `${Math.round(n / 100) / 10} tys.`.replace('.', ',') : String(n));
</script>

<template>
  <span v-if="filmweb && filmweb.rating" class="rating" :class="size" :aria-label="`Ocena na Filmwebie: ${fmt(filmweb.rating)} na 10`">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" /></svg>
    <b>{{ fmt(filmweb.rating) }}</b>
    <span class="src">Filmweb<template v-if="size === 'lg' && filmweb.votes">, {{ votes(filmweb.votes) }} ocen</template></span>
  </span>
</template>
