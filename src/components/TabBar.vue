<script setup>
import Icon from './Icon.vue';
defineProps({ active: String });
</script>

<template>
  <nav class="tabbar" aria-label="Główna nawigacja">
    <router-link to="/" :class="{ active: active === 'prasowka' }" :aria-current="active === 'prasowka' ? 'page' : undefined">
      <Icon name="sun" /><span>Dziś</span>
    </router-link>
    <router-link to="/polecajki" :class="{ active: active === 'polecajki' }" :aria-current="active === 'polecajki' ? 'page' : undefined">
      <Icon name="film" /><span>Polecajki</span>
    </router-link>
  </nav>
</template>
