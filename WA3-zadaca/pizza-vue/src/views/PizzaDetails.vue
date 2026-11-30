<template>
    <div class="min-h-screen p-8 bg-white bg-[url('/background.png')] bg-cover bg-center bg-no-repeat">
        <div class="mx-auto max-w-3xl">
            <button @click="router.push('/')" class="mb-6 bg-orange-500 text-white font-semibold px-4 py-2 rounded-xl hover:bg-orange-600 transition-all cursor-pointer">
                ← Natrag na popis
            </button>

            <p v-if="greska" class="rounded-lg bg-red-100 p-4 text-center text-red-700">{{ greska }}</p>

            <div v-if="pizza" class="overflow-hidden rounded-xl bg-white shadow-lg">
                <img :src="pizza.slika_url" :alt="pizza.naziv" class="h-72 w-full object-cover" />

                <div class="p-6">
                    <h1 class="text-3xl font-bold text-orange-500">{{ pizza.naziv }}</h1>

                    <h2 class="mt-6 mb-2 text-lg font-semibold text-slate-700">Sastojci</h2>
                    <div class="flex flex-wrap gap-2">
                        <span v-for="sastojak in pizza.sastojci" :key="sastojak" class="rounded-full bg-orange-500 px-3 py-1 text-sm text-white">
                            {{ sastojak }}
                        </span>
                    </div>

                    <h2 class="mt-6 mb-2 text-lg font-semibold text-slate-700">Cijene</h2>
                    <div class="space-y-2">
                        <div v-for="(cijena, velicina) in pizza.cijene" :key="velicina" class="flex justify-between text-gray-700">
                            <span class="font-medium">{{ velicina }}</span>
                            <span>€{{ cijena }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute(); // trenutna ruta, iz nje čitamo :naziv
const router = useRouter(); // za navigaciju natrag na popis

const pizza = ref(null);
const greska = ref('');

async function fetchPizza() {
    try {
        const response = await axios.get('http://localhost:3000/pizze/' + route.params.naziv);
        pizza.value = response.data;
    } catch (error) {
        console.error('Greška pri dohvaćanju pizze:', error);
        if (error.response) {
            greska.value = error.response.data.message; // npr. "Pizza s nazivom 'Hawaii' nije pronađena."
        } else {
            greska.value = 'Poslužitelj nije dostupan.';
        }
    }
}

onMounted(() => {
    fetchPizza();
});
</script>
