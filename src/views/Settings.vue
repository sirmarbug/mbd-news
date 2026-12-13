<script setup>
import Icon from '../components/Icon.vue';
import { theme } from '../theme.js';

const version = __APP_VERSION__;
const built = __BUILD_DATE__.split('-').reverse().join('.');

const options = [
  { id: 'light', name: 'Jasny', desc: 'Chłodna, jasna kolorystyka na poranne czytanie.',
    bg: '#EEF1F7', card: '#FFFFFF', strong: '#161C33', line: '#C9D0E0', accent: '#F0A92E' },
  { id: 'dark', name: 'Ciemny', desc: 'Kinowy fiolet, wygodny wieczorem.',
    bg: '#17122B', card: '#241C42', strong: '#B49CFF', line: '#3D3366', accent: '#F0A92E' },
];
</script>

<template>
  <main class="screen" style="min-height: 100dvh">
    <h1 class="display" style="font-size: clamp(48px, 14vw, 64px)">Ustawienia</h1>

    <section class="group" aria-labelledby="theme-heading">
      <h2 id="theme-heading">Motyw</h2>
      <div class="themes" role="radiogroup" aria-labelledby="theme-heading">
        <button v-for="o in options" :key="o.id" type="button" role="radio" class="theme-option"
          :aria-checked="theme === o.id" @click="theme = o.id">
          <span class="preview" :style="{ background: o.bg }" aria-hidden="true">
            <i :style="{ width: '46%', height: '12px', background: o.strong, borderRadius: '6px' }"></i>
            <i :style="{ width: '30%', background: o.line }"></i>
            <span :style="{ marginTop: 'auto', height: '46px', borderRadius: '12px', background: o.strong, display: 'flex', alignItems: 'flex-end', padding: '8px' }">
              <i :style="{ width: '60%', background: o.bg, opacity: 0.8 }"></i>
            </span>
            <span :style="{ display: 'flex', gap: '4px' }">
              <i :style="{ flex: 1, background: o.card }"></i><i :style="{ width: '8px', background: o.accent }"></i>
            </span>
          </span>
          <span class="label">{{ o.name }}<span class="check"><Icon v-if="theme === o.id" name="check" style="width: 14px; height: 14px" /></span></span>
          <span class="desc">{{ o.desc }}</span>
        </button>
      </div>
    </section>

    <p class="version">mbd-news {{ version }}<br />zbudowano {{ built }}</p>
  </main>
</template>
