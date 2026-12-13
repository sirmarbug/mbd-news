<script setup>
import Icon from './Icon.vue';
defineProps({ active: String });

const tabs = [
  { id: 'prasowka', to: '/', icon: 'sun', label: 'Dziś' },
  { id: 'polecajki', to: '/polecajki', icon: 'film', label: 'Polecajki' },
  { id: 'wydarzenia', to: '/wydarzenia', icon: 'pin', label: 'Wydarzenia' },
  { id: 'ustawienia', to: '/ustawienia', icon: 'settings', label: 'Ustawienia' },
];
</script>

<template>
  <nav class="tabbar" aria-label="Główna nawigacja">
    <router-link v-for="t in tabs" :key="t.id" :to="t.to" :class="{ active: active === t.id }" :aria-current="active === t.id ? 'page' : undefined">
      <Icon :name="t.icon" /><span>{{ t.label }}</span>
    </router-link>
  </nav>
</template>
