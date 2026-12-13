<script setup>
import { ref } from 'vue';
// Zwiastun z YouTube: najpierw sama miniatura, odtwarzacz ładuje się dopiero po dotknięciu.
const props = defineProps({ youtubeId: { type: String, required: true }, title: { type: String, default: '' } });
const playing = ref(false);
</script>

<template>
  <div class="trailer">
    <iframe v-if="playing"
      :src="`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0`"
      :title="`Zwiastun: ${title}`" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
    <button v-else type="button" class="trailer-cover" :aria-label="`Odtwórz zwiastun: ${title}`" @click="playing = true">
      <img :src="`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`" alt="" loading="lazy" onerror="this.style.visibility='hidden'" />
      <span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg></span>
      <span class="trailer-label">Zwiastun</span>
    </button>
  </div>
</template>
