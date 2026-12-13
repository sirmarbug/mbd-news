<script setup>
defineProps({ name: { type: String, required: true } });
</script>

<template>
  <svg v-if="name === 'sun'" viewBox="0 0 22 22" aria-hidden="true">
    <path d="M2 15h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    <path d="M5 15a6 6 0 0 1 12 0" fill="#F0A92E" />
  </svg>
  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <template v-if="name === 'film'"><rect x="3" y="7" width="18" height="13" rx="3" /><path d="M8 3l4 4 4-4" /></template>
    <template v-else-if="name === 'calendar'"><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9 3v4M15 3v4" /></template>
    <path v-else-if="name === 'back'" d="M15 5l-7 7 7 7" stroke-width="2" />
    <path v-else-if="name === 'next'" d="M9 5l7 7-7 7" stroke-width="2" />
    <path v-else-if="name === 'external'" d="M10 14l10-10M14 4h6v6M20 14v6H4V4h6" stroke-width="2" />
    <path v-else-if="name === 'share'" d="M12 3v12M7 8l5-5 5 5M5 13v6h14v-6" />
  </svg>
</template>
