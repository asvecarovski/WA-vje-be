<template>
    <footer class="fixed bottom-0 left-0 right-0 max-h-[75vh] overflow-y-auto bg-slate-700 backdrop-blur-sm border-t border-slate-600 shadow-xl p-4 sm:p-6 text-white">
        <button class="absolute top-2 right-2 text-slate-300 hover:text-white text-xl font-bold cursor-pointer" @click="emit('close')">×</button>

        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4 sm:gap-6">
            <!-- Slika pizze i naziv -->
            <div class="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left gap-2 w-full sm:w-auto">
                <img :src="odabranaPizza.slika_url" :alt="odabranaPizza.naziv" class="w-12 h-12 sm:w-16 sm:h-16 rounded-lg object-cover shadow-md shadow-black/40" />

                <div>
                    <h3 class="font-bold tracking-wide text-base sm:text-lg text-orange-400">{{ odabranaPizza.naziv }}</h3>
                </div>
            </div>

            <!-- Odabir veličina + cijene -->
            <div class="flex items-center justify-center sm:justify-start flex-wrap gap-2 w-full sm:w-auto">
                <button
                    v-for="(cijena, velicina) in odabranaPizza.cijene"
                    :key="velicina"
                    @click="odabranaVelicina = velicina"
                    :class="[
                        'px-3 py-1 rounded-lg border border-slate-500 text-sm sm:text-base hover:bg-orange-500 hover:text-white transition-all cursor-pointer',
                        odabranaVelicina === velicina ? 'bg-orange-500 text-white' : 'bg-slate-600/40 text-white'
                    ]"
                >
                    {{ velicina }} – {{ cijena }}€
                </button>
            </div>

            <!-- Odabir količine -->
            <div class="flex items-center justify-center space-x-2 w-full sm:w-auto">
                <button
                    @click="kolicina > 1 ? kolicina-- : (kolicina = 1)"
                    class="w-8 h-8 flex items-center justify-center rounded-full bg-orange-500 text-white font-bold hover:bg-orange-600 transition-all cursor-pointer"
                >
                    -
                </button>

                <div class="px-3 py-1 bg-slate-600/40 backdrop-blur-sm rounded-md border border-slate-500 text-sm sm:text-base">{{ kolicina }}</div>

                <button
                    @click="kolicina ? kolicina++ : (kolicina = 1)"
                    class="w-8 h-8 flex items-center justify-center rounded-full bg-orange-500 text-white font-bold hover:bg-orange-600 transition-all cursor-pointer"
                >
                    +
                </button>
            </div>

            <div class="w-full sm:w-auto text-center font-semibold text-lg text-orange-400 tracking-wide">Ukupno: {{ ukupna_cijena_stavke || '0.00' }}€</div>

            <button
                @click="dodajUNarudzbu"
                class="bg-orange-500 text-white font-semibold px-4 py-2 rounded-xl shadow-md shadow-black/40 hover:bg-orange-600 transition-all tracking-wide cursor-pointer w-full sm:w-auto text-center"
            >
                Dodaj u košaricu
            </button>
        </div>

        <!-- Poruka o statusu narudžbe (tekst dolazi s poslužitelja) -->
        <div v-if="poruka" :class="['mt-4 max-w-2xl mx-auto rounded-lg p-3 text-center font-medium', uspjeh ? 'bg-green-600' : 'bg-red-600']">
            {{ poruka }}
        </div>

        <!-- Stavke u košarici -->
        <div v-if="narucene_pizze.length" class="mt-4 max-w-2xl mx-auto bg-slate-800/50 backdrop-blur-sm rounded-lg p-3 border border-slate-600">
            <h4 class="font-semibold text-lg text-white mb-2">Stavke u košarici:</h4>
            <ul class="space-y-2">
                <li v-for="(stavka, index) in narucene_pizze" :key="index" class="flex items-center justify-between bg-slate-700/50 rounded-md p-2">
                    <div class="text-white">{{ stavka.naziv }} ({{ stavka.velicina }}) x{{ stavka.kolicina }}</div>
                    <div class="flex items-center gap-3">
                        <div class="text-orange-400 font-semibold">{{ (stavka.cijena * stavka.kolicina).toFixed(2) }}€</div>
                        <button @click="obrisiStavku(index)" class="w-7 h-7 rounded-full bg-red-500 hover:bg-red-600 text-white font-bold cursor-pointer">×</button>
                    </div>
                </li>
            </ul>

            <!-- Podaci za dostavu -->
            <h4 class="font-semibold text-lg text-white mt-4 mb-2">Podaci za dostavu:</h4>
            <div class="space-y-2">
                <input v-model="prezime" type="text" placeholder="Prezime" class="w-full rounded-lg border border-slate-500 bg-slate-600/40 px-3 py-2 text-white" />
                <input v-model="adresa" type="text" placeholder="Adresa" class="w-full rounded-lg border border-slate-500 bg-slate-600/40 px-3 py-2 text-white" />
                <input v-model="telefon" type="text" placeholder="Broj telefona" class="w-full rounded-lg border border-slate-500 bg-slate-600/40 px-3 py-2 text-white" />
            </div>

            <p v-if="greskaObrasca" class="mt-2 text-red-300">{{ greskaObrasca }}</p>

            <button
                @click="posaljiNarudzbu"
                class="mt-3 w-full bg-orange-500 text-white font-semibold px-4 py-2 rounded-xl shadow-md shadow-black/40 hover:bg-orange-600 transition-all tracking-wide cursor-pointer"
            >
                Naruči
            </button>
        </div>
    </footer>
</template>

<script setup>
import { ref, computed } from 'vue';
import axios from 'axios';

const props = defineProps({
    odabranaPizza: {
        type: Object,
        required: true
    }
});

const emit = defineEmits(['close']);

const odabranaVelicina = ref('mala'); // početna (zadana) vrijednost
const kolicina = ref(1); // početna (zadana) količina
const narucene_pizze = ref([]);

// podaci za dostavu iz obrasca
const prezime = ref('');
const adresa = ref('');
const telefon = ref('');
const greskaObrasca = ref('');

// status narudžbe
const poruka = ref('');
const uspjeh = ref(false);

const ukupna_cijena_stavke = computed(() => {
    const cijenaPoKomadu = props.odabranaPizza.cijene[odabranaVelicina.value];
    return (cijenaPoKomadu * kolicina.value).toFixed(2);
});

function dodajUNarudzbu() {
    const novaStavka = {
        naziv: props.odabranaPizza.naziv,
        velicina: odabranaVelicina.value,
        kolicina: kolicina.value,
        cijena: props.odabranaPizza.cijene[odabranaVelicina.value] // pamtimo cijenu da je možemo prikazati u košarici
    };
    narucene_pizze.value.push(novaStavka); // dodajemo stavku u polje naručenih pizza
    poruka.value = '';
    console.log('Naručene pizze:', narucene_pizze.value);
}

function obrisiStavku(index) {
    narucene_pizze.value.splice(index, 1); // brišemo 1 element na poziciji index
}

async function posaljiNarudzbu() {
    // provjera podataka za dostavu
    if (prezime.value === '' || adresa.value === '' || telefon.value === '') {
        greskaObrasca.value = 'Molimo unesite prezime, adresu i broj telefona.';
        return;
    }
    if (telefon.value.length < 6) {
        greskaObrasca.value = 'Broj telefona mora imati barem 6 znamenki.';
        return;
    }
    greskaObrasca.value = '';

    try {
        const odgovor = await axios.post('http://localhost:3000/narudzbe', {
            narucene_pizze: narucene_pizze.value,
            podaci_dostava: {
                prezime: prezime.value,
                adresa: adresa.value,
                telefon: telefon.value
            }
        });

        console.log('Narudžba uspješno poslana:', odgovor.data);
        uspjeh.value = true;
        poruka.value = odgovor.data.message; // poruka s poslužitelja

        // resetiraj narudžbu nakon slanja
        narucene_pizze.value = [];
        prezime.value = '';
        adresa.value = '';
        telefon.value = '';
    } catch (error) {
        console.error('Greška pri slanju narudžbe:', error);
        uspjeh.value = false;

        // ako je poslužitelj vratio poruku greške, prikazujemo nju
        if (error.response) {
            poruka.value = error.response.data.message;
        } else {
            poruka.value = 'Došlo je do greške pri slanju narudžbe.';
        }
    }
}
</script>
