import { createApp } from 'vue';
import App from './App.vue';
import { router } from './router.js';
import { installTransitions } from './transitions.js';
import './style.css';

installTransitions(router);

createApp(App).use(router).mount('#app');
