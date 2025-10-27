<template>
    <div class="max-w-sm mx-auto bg-white shadow-xl rounded-2xl overflow-hidden dark:bg-gray-800">
        <div class="relative">
            <img :src="mainImage" :alt="event.title" class="w-full h-56 object-cover" />
            <div class="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                {{ event.date }}
            </div>
        </div>
        <div class="p-5">
            <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-200 truncate">
                {{ event.title }}
            </h2>
            <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {{ event.description }}
            </p>
            <div class="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div class="flex flex-col items-start space-y-1">
                    <div class="flex items-center space-x-2">
                        <svg class="w-5 h-5 text-gray-500 dark:text-gray-400" xmlns="http://www.w3.org/2000/svg"
                            fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M12 8c1.104 0 2-.896 2-2s-.896-2-2-2-2 .896-2 2 .896 2 2 2zm0 0v10m0 0H9m3 0h3" />
                        </svg>
                        <span class="text-gray-600 dark:text-gray-400 text-sm">
                            {{ event?.location ? event.location : 'Lapa Lapa Caucel' }}
                        </span>
                    </div>
                    <div class="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                        <svg class="w-5 h-5 text-gray-500 dark:text-gray-400" xmlns="http://www.w3.org/2000/svg"
                            fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M16 7h.01M12 7h.01M8 7h.01M21 12c0 4.418-4.03 8-9 8s-9-3.582-9-8 4.03-8 9-8 9 3.582 9 8z" />
                        </svg>
                        <span>
                            Boletos Disponibles: <span class="font-semibold">{{ remainingTickets }}</span>
                        </span>
                    </div>
                </div>
                <button @click="buyTicketsAction()"
                    class="w-full md:w-auto px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-lg transition duration-300">
                    Comprar Boletos
                </button>
            </div>
        </div>
    </div>

    <!-- BUY TICEKTS MODAL HERE -->
    <BuyTicketsModal :showModal="showBuyTicketsModal" :event="event" @close="closeBuyTicketsModal"
        @confirm="confirmBuyTicketsModal" />
</template>

<script setup>

import { S3_DOMAIN } from '@/services/api-constants';
import { computed, ref } from 'vue';
import BuyTicketsModal from '@/components/modal/BuyTickets.vue';
import { useReservationStore } from '@/stores/reservationStore';

const reservationStore = useReservationStore();
const showBuyTicketsModal = ref(false);
const props = defineProps({
    event: {
        type: Object,
        required: true,
        default: () => ({
            title: "Concert Night",
            description: "Join us for an unforgettable evening with live performances.",
            date: "Jul 28, 2025",
            location: "Arena Monterrey",
            images: ["https://source.unsplash.com/random/800x600?concert"],
            ticketsRemaining: 50,
            timeSlots: []
        }),
    },
});

const mainImage = computed(() => {
    const img = props.event.images?.[0];
    if (!img) return 'https://placehold.co/600x400?text=No+Image';
    return img.startsWith('https') ? img : S3_DOMAIN + img;
});

const remainingTickets = computed(() =>
    props.event.timeSlots.reduce((acc, item) => acc + item.remaining, 0)
);

const confirmBuyTicketsModal = (data) => {
    console.log('click in selected time', data)
    reservationStore.create(data);
    showBuyTicketsModal.value = false;
}

const buyTicketsAction = () => {
    showBuyTicketsModal.value = true;
};

const closeBuyTicketsModal = () => {
    showBuyTicketsModal.value = false;
}

</script>
