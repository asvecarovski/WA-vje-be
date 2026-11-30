import { createRouter, createWebHistory } from 'vue-router';
import PizzaList from '@/components/PizzaList.vue';
import PizzaDetails from '@/views/PizzaDetails.vue';

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: '/', name: 'pizze', component: PizzaList },
        { path: '/pizze/:naziv', name: 'pizza-detalji', component: PizzaDetails }
    ]
});

export default router;
