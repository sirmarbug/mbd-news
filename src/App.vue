<script setup>
import { useRoute } from 'vue-router';
import TabBar from './components/TabBar.vue';
import './theme.js';

const route = useRoute();
</script>

<template>
  <router-view />
  <TabBar v-if="!route.meta.hideTabs" :active="route.meta.tab" />
</template>
