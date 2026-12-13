import { createRouter, createWebHashHistory } from 'vue-router';
import Today from './views/Today.vue';
import Read from './views/Read.vue';
import PrasowkaArchive from './views/PrasowkaArchive.vue';
import Picks from './views/Picks.vue';
import PicksArchive from './views/PicksArchive.vue';
import Settings from './views/Settings.vue';
import PickDetail from './views/PickDetail.vue';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'today', component: Today, meta: { tab: 'prasowka' } },
    { path: '/prasowka/:date', name: 'edition', component: Today, meta: { tab: 'prasowka' } },
    { path: '/prasowka/:date/:section', name: 'read', component: Read, meta: { tab: 'prasowka', hideTabs: true } },
    { path: '/archiwum/prasowka', name: 'prasowka-archive', component: PrasowkaArchive, meta: { tab: 'prasowka' } },
    { path: '/polecajki', name: 'picks', component: Picks, meta: { tab: 'polecajki' } },
    { path: '/polecajki/:date', name: 'picks-edition', component: Picks, meta: { tab: 'polecajki' } },
    { path: '/polecajki/:date/:i(\\d+)', name: 'pick', component: PickDetail, meta: { tab: 'polecajki' } },
    { path: '/archiwum/polecajki', name: 'picks-archive', component: PicksArchive, meta: { tab: 'polecajki' } },
    { path: '/ustawienia', name: 'settings', component: Settings, meta: { tab: 'ustawienia' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
