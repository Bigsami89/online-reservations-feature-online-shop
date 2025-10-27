<template>
    <AdminLayout>
        <PageBreadcrumb :pageTitle="currentPageTitle" />
        <div class="min-h-screen w-full max-w-md mx-auto pt-12">
            <div
                class="rounded-2xl border border-gray-200 bg-white px-8 py-10 shadow-lg dark:border-gray-800 dark:bg-white/[0.03] transition">
                <div class="flex flex-col items-center space-y-6">

                    <!-- Success message with QR -->
                    <div v-if="isPaid" class="flex flex-col items-center w-full">
                        <svg class="w-20 h-20 text-green-500 mb-4 animate-pulse" fill="none" stroke="currentColor"
                            stroke-width="2" viewBox="0 0 48 48">
                            <circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="3" fill="none" />
                            <path d="M14 25l7 7 13-13" stroke="currentColor" stroke-width="3" fill="none"
                                stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                        <h2 class="text-2xl font-bold text-green-600 mb-2">¡Pago completado!</h2>
                        <p class="text-gray-600 dark:text-gray-300 mb-4 text-center">
                            Tu pago ha sido procesado con éxito.<br>
                            Guarda este código QR y muéstralo al acceder a tu evento.
                        </p>
                        <div
                            class="flex flex-col items-center bg-green-50 border border-green-200 rounded-xl py-6 px-6 mb-4 shadow-sm">
                            <QrcodeVue :value="qrValue" :size="220" class="mb-5" />
                            <div class="text-center font-extrabold text-2xl text-green-700 tracking-widest mb-4">
                                {{ reservation.code }}
                            </div>
                            <div class="text-sm text-gray-700 dark:text-gray-100 text-center opacity-80">
                                <div><span class="font-medium">Nombre:</span> {{ reservation.fullname }}</div>
                                <div><span class="font-medium">Correo:</span> {{ reservation.email }}</div>
                                <div><span class="font-medium">Reservación:</span> {{ reservation._id }}</div>
                            </div>
                        </div>
                        <div class="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm text-green-800">
                            <span class="font-medium">Estatus:</span> {{ reservation.status }}
                        </div>
                    </div>

                    <!-- Waiting spinner -->
                    <div v-else class="flex flex-col items-center">
                        <svg class="animate-spin h-12 w-12 text-blue-500 mb-4" xmlns="http://www.w3.org/2000/svg"
                            fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4">
                            </circle>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                        </svg>
                        <h2 class="text-2xl font-semibold text-blue-600 mb-2">Esperando confirmación de pago...</h2>
                        <p class="text-gray-600 dark:text-gray-300 mb-4">Estamos procesando tu pago.<br>Esta página se
                            actualizará automáticamente.</p>
                        <div v-if="reservation"
                            class="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-800">
                            <span class="font-medium">Estatus actual:</span> {{ reservation.status }}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </AdminLayout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import AdminLayout from "@/components/layout/AdminLayout.vue";
import PageBreadcrumb from "@/components/common/PageBreadcrumb.vue";
import { useRoute } from 'vue-router'
import { useReservationStore } from '@/stores/reservationStore'
import QrcodeVue from 'qrcode.vue'

const reservationStore = useReservationStore()
const reservation = computed(() => reservationStore.currentReservation)
const route = useRoute()
const reservationId = route.query.reservationId
const currentPageTitle = ref("Procesando el pago");

const isPaid = ref(false)

// Construct the QR value as JSON (email, reservationId, code)
const qrValue = computed(() => {
    if (!reservation.value) return ''
    return JSON.stringify({
        email: reservation.value.email,
        reservationId: reservation.value._id,
        code: reservation.value.code,
    })
})

async function pollReservationStatus(id, maxTries = 10, interval = 2000) {
    for (let i = 0; i < maxTries; i++) {
        await reservationStore.getReservationStatus(id)
        const status = reservationStore.currentReservation?.status
        if (status === 'paid') {
            isPaid.value = true
            break
        }
        await new Promise(resolve => setTimeout(resolve, interval))
    }
}

onMounted(() => {
    if (reservationId) {
        pollReservationStatus(reservationId)
    }
})
</script>
