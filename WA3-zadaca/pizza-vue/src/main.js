import './assets/tailwind.css';

import { createApp } from 'vue';
import { OhVueIcon } from 'oh-vue-icons';
import App from './App.vue';
import router from './router';

const app = createApp(App);

app.use(router);
app.component('v-icon', OhVueIcon); // mapiraj OhVueIcon komponentu na "v-icon" HTML tag

app.mount('#app');
