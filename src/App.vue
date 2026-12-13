<script setup>
import { computed, watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import TabBar from './components/TabBar.vue';

const route = useRoute();
const dark = computed(() => !!route.meta.dark);

watchEffect(() => {
  document.body.classList.toggle('dark', dark.value);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark.value ? '#17122B' : route.meta.hideTabs ? '#FFFFFF' : '#EEF1F7');
});
</script>

<template>
  <router-view />
  <TabBar v-if="!route.meta.hideTabs" :active="route.meta.tab" />
</template>
