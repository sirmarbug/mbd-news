<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import Icon from './Icon.vue';

// Pasek nawigacji w stylu iOS: zawsze widoczny u góry, tytuł wyśrodkowany,
// po lewej sama strzałka powrotu (opcjonalnie), po prawej akcje ekranu.
defineProps({
  title: { type: String, required: true },
  back: { type: String, default: '' },
  backLabel: { type: String, default: 'Wróć' },
});

const scrolled = ref(false);
const onScroll = () => { scrolled.value = window.scrollY > 4; };
onMounted(() => { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }); });
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll));
</script>

<template>
  <header class="navbar" :class="{ scrolled }">
    <div class="navbar-inner">
      <div class="navbar-side">
        <router-link v-if="back" :to="back" class="nav-btn" :aria-label="backLabel"><Icon name="back" /></router-link>
        <slot name="left" />
      </div>
      <h1>{{ title }}</h1>
      <div class="navbar-side right"><slot name="right" /></div>
    </div>
    <slot name="bottom" />
  </header>
</template>
