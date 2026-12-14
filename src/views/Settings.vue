<script setup>
import Icon from '../components/Icon.vue';
import NavBar from '../components/NavBar.vue';
import { computed } from 'vue';
import draggable from 'vuedraggable';
import { theme } from '../theme.js';
import { sectionPrefs, sectionName, resetSections } from '../sections.js';
import { sectionColor } from '../data.js';

const prefs = computed({ get: () => sectionPrefs.value, set: (v) => { sectionPrefs.value = v; } });
const visibleCount = computed(() => sectionPrefs.value.filter((p) => p.visible).length);

// Klawiatura: strzałki na uchwycie przesuwają dział o jedno miejsce.
function move(index, delta, event) {
  const to = index + delta;
  const list = [...sectionPrefs.value];
  if (to < 0 || to >= list.length) return;
  [list[index], list[to]] = [list[to], list[index]];
  sectionPrefs.value = list;
  const target = event?.currentTarget;
  requestAnimationFrame(() => target?.closest('ul')?.querySelectorAll('.grip')[to]?.focus());
}

const version = __APP_VERSION__;
const built = __BUILD_DATE__.split('-').reverse().join('.');

const options = [
  { id: 'system', name: 'System', desc: 'Jak w ustawieniach urządzenia.' },
  { id: 'light', name: 'Jasny', desc: 'Chłodne, jasne kolory.',
    bg: '#EEF1F7', card: '#FFFFFF', strong: '#161C33', line: '#C9D0E0', accent: '#F0A92E' },
  { id: 'dark', name: 'Ciemny', desc: 'Kinowy fiolet.',
    bg: '#17122B', card: '#241C42', strong: '#B49CFF', line: '#3D3366', accent: '#F0A92E' },
];
</script>

<template>
  <NavBar title="Ustawienia" />
  <main class="screen" style="min-height: calc(100dvh - 53px - var(--safe-top))">

    <section class="group" aria-labelledby="theme-heading">
      <h2 id="theme-heading">Motyw</h2>
      <div class="themes" role="radiogroup" aria-labelledby="theme-heading">
        <button v-for="o in options" :key="o.id" type="button" role="radio" class="theme-option"
          :aria-checked="theme === o.id" @click="theme = o.id">
          <span v-if="o.id === 'system'" class="preview split" aria-hidden="true">
            <span style="background: #EEF1F7"><i style="width: 70%; height: 12px; background: #161C33; border-radius: 6px"></i><span style="margin-top: auto; height: 46px; border-radius: 12px 0 0 12px; background: #161C33"></span></span>
            <span style="background: #17122B"><i style="width: 40%; height: 12px; background: #B49CFF; border-radius: 6px"></i><span style="margin-top: auto; height: 46px; border-radius: 0 12px 12px 0; background: #B49CFF"></span></span>
          </span>
          <span v-else class="preview" :style="{ background: o.bg }" aria-hidden="true">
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

    <section class="group" aria-labelledby="sections-heading">
      <h2 id="sections-heading">Działy Codziennika</h2>
      <p class="hint">Przeciągnij dział za uchwyt, aby zmienić kolejność. Ukryte działy nie pokazują się w widoku Dziś.</p>
      <draggable v-model="prefs" item-key="id" handle=".grip" tag="ul" class="sections-list" :animation="180"
        ghost-class="drag-ghost" chosen-class="drag-chosen" :force-fallback="true" fallback-class="drag-fallback">
        <template #item="{ element, index }">
          <li class="section-row" :class="{ off: !element.visible }">
            <button type="button" class="grip" :aria-label="`Przesuń dział ${sectionName(element.id)}: strzałki w górę i w dół`"
              @keydown.up.prevent="move(index, -1, $event)" @keydown.down.prevent="move(index, 1, $event)">
              <Icon name="grip" />
            </button>
            <span class="dot" :style="{ background: sectionColor(element.id) }"></span>
            <span class="name">{{ sectionName(element.id) }}</span>
            <label class="switch">
              <input v-model="element.visible" type="checkbox" role="switch" :aria-label="`Pokazuj dział ${sectionName(element.id)}`" />
              <span aria-hidden="true"></span>
            </label>
          </li>
        </template>
      </draggable>
      <div class="sections-foot">
        <span>Widoczne: {{ visibleCount }} z {{ prefs.length }}</span>
        <button type="button" class="link-btn" @click="resetSections">Przywróć domyślne</button>
      </div>
    </section>

    <p class="version">MBD News {{ version }}<br />zbudowano {{ built }}</p>
  </main>
</template>
