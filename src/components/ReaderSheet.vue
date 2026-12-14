<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue';
import { reader, FONTS, SIZES, LINE_HEIGHTS, MARGINS, resetReader, isDefault } from '../readerSettings.js';

// Wysuwany od dołu panel z ustawieniami tekstu artykułu.
const props = defineProps({ open: Boolean });
const emit = defineEmits(['close']);
const panel = ref(null);
let opener = null;

const step = (d) => {
  const i = SIZES.indexOf(reader.size) + d;
  if (i >= 0 && i < SIZES.length) reader.size = SIZES[i];
};
const onKey = (e) => { if (e.key === 'Escape') emit('close'); };

watch(() => props.open, async (open) => {
  if (open) {
    opener = document.activeElement;
    window.addEventListener('keydown', onKey);
    await nextTick();
    panel.value?.querySelector('button')?.focus();
  } else {
    window.removeEventListener('keydown', onKey);
    opener?.focus?.();
  }
});
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));

// Przeciągnięcie uchwytu w dół zamyka panel.
let startY = null;
const dragY = ref(0);
const onDown = (e) => { startY = e.clientY; e.target.setPointerCapture?.(e.pointerId); };
const onMove = (e) => { if (startY !== null) dragY.value = Math.max(0, e.clientY - startY); };
const onUp = () => { if (dragY.value > 80) emit('close'); startY = null; dragY.value = 0; };
</script>

<template>
  <Teleport to="body">
    <Transition name="fade"><div v-if="open" class="sheet-backdrop" @click="emit('close')"></div></Transition>
    <Transition name="sheet">
      <div v-if="open" ref="panel" class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"
        :style="dragY ? { transform: `translateY(${dragY}px)`, transition: 'none' } : null">
        <div class="sheet-grabber" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp"><span></span></div>
        <div class="sheet-head">
          <h2 id="sheet-title">Wygląd tekstu</h2>
          <button type="button" class="link-btn" @click="emit('close')">Gotowe</button>
        </div>

        <div class="sheet-row">
          <span class="sheet-label" id="size-label">Wielkość liter</span>
          <div class="stepper" role="group" aria-labelledby="size-label">
            <button type="button" aria-label="Mniejsze litery" :disabled="reader.size === SIZES[0]" @click="step(-1)"><span style="font-size: 15px">A</span></button>
            <output aria-live="polite">{{ reader.size }}</output>
            <button type="button" aria-label="Większe litery" :disabled="reader.size === SIZES[SIZES.length - 1]" @click="step(1)"><span style="font-size: 23px">A</span></button>
          </div>
        </div>

        <div class="sheet-row">
          <span class="sheet-label" id="font-label">Czcionka</span>
          <div class="font-grid" role="radiogroup" aria-labelledby="font-label">
            <button v-for="f in FONTS" :key="f.id" type="button" role="radio" :aria-checked="reader.font === f.id"
              :style="{ fontFamily: f.family }" @click="reader.font = f.id">
              <b>Aa</b><span>{{ f.label }}</span>
            </button>
          </div>
        </div>

        <div class="sheet-row">
          <span class="sheet-label" id="lh-label">Odstępy między liniami</span>
          <div class="segmented" role="radiogroup" aria-labelledby="lh-label">
            <button v-for="(o, k) in LINE_HEIGHTS" :key="o.id" type="button" role="radio" :aria-checked="reader.lineHeight === o.id"
              :aria-pressed="reader.lineHeight === o.id" :aria-label="o.label" @click="reader.lineHeight = o.id">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="['M4 7h16M4 11h16M4 15h16M4 19h11', 'M4 6h16M4 11h16M4 16h16', 'M4 5h16M4 12h16M4 19h16'][k]" /></svg>
              <span>{{ o.label }}</span>
            </button>
          </div>
        </div>

        <div class="sheet-row">
          <span class="sheet-label" id="m-label">Marginesy</span>
          <div class="segmented" role="radiogroup" aria-labelledby="m-label">
            <button v-for="(o, k) in MARGINS" :key="o.id" type="button" role="radio" :aria-checked="reader.margin === o.id"
              :aria-pressed="reader.margin === o.id" :aria-label="o.label" @click="reader.margin = o.id">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="['M5 4v16M19 4v16M8 8h8M8 12h8M8 16h8', 'M5 4v16M19 4v16M9 8h6M9 12h6M9 16h6', 'M5 4v16M19 4v16M10 8h4M10 12h4M10 16h4'][k]" /></svg>
              <span>{{ o.label }}</span>
            </button>
          </div>
        </div>

        <button type="button" class="sheet-reset" :disabled="isDefault()" @click="resetReader">Przywróć domyślne</button>
      </div>
    </Transition>
  </Teleport>
</template>
