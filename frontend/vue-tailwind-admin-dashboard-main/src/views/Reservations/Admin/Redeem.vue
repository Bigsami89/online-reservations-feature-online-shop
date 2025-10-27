<template>
    <AdminLayout>
        <PageBreadcrumb :pageTitle="currentPageTitle" />
        <div class="min-h-screen px-0">
            <!-- Tabs Bar: top-left, full-width, only if not showing result -->
            <template v-if="!showQrInfo">
                <div class="w-full border-b border-gray-200 dark:border-gray-700 px-0 xl:px-10 flex">
                    <button class="py-3 px-6 font-medium focus:outline-none transition" :class="activeTab === 0
                        ? 'border-b-2 border-green-500 text-green-700 dark:text-green-400'
                        : 'text-gray-500 dark:text-gray-400'" @click="activeTab = 0">
                        Escanear QR
                    </button>
                    <button class="py-3 px-6 font-medium focus:outline-none transition" :class="activeTab === 1
                        ? 'border-b-2 border-blue-500 text-blue-700 dark:text-blue-400'
                        : 'text-gray-500 dark:text-gray-400'" @click="activeTab = 1">
                        Validar por Email y Código
                    </button>
                </div>
            </template>
            <div class="w-full flex justify-center">
                <div class="w-full max-w-lg">
                    <div
                        class="rounded-2xl border border-gray-200 bg-white px-5 py-7 shadow-lg dark:border-gray-800 dark:bg-white/[0.03] transition mt-4">
                        <!-- QR Info Section (show after scan or manual validation) -->
                        <div v-if="showQrInfo" class="flex flex-col items-center space-y-6">
                            <svg class="w-16 h-16 text-green-500 mb-2" fill="none" stroke="currentColor"
                                stroke-width="2" viewBox="0 0 48 48">
                                <circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="3" fill="none" />
                                <path d="M14 25l7 7 13-13" stroke="currentColor" stroke-width="3" fill="none"
                                    stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                            <h2 class="text-2xl font-bold text-green-600 mb-2">Reservación encontrada</h2>
                            <div
                                class="w-full bg-green-50 border border-green-200 rounded-xl py-6 px-6 mb-2 shadow-sm flex flex-col items-center">
                                <div class="mb-2 text-gray-700 text-center">
                                    <span class="font-semibold">Correo:</span>
                                    <span class="font-mono">{{ qrData.email }}</span>
                                </div>
                                <div class="mb-2 text-gray-700 text-center">
                                    <span class="font-semibold">Reservation ID:</span>
                                    <span class="font-mono">{{ qrData.reservationId }}</span>
                                </div>
                                <div class="mb-2 text-gray-700 text-center">
                                    <span class="font-semibold">Código:</span>
                                    <span class="text-green-800 font-extrabold text-xl tracking-widest font-mono">{{
                                        qrData.code }}</span>
                                </div>
                            </div>
                            <button
                                class="px-4 py-2 mt-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                                @click="resetQrScan">
                                Validar otra reservación
                            </button>
                        </div>
                        <!-- Tabs Content (show until scan/manual search/validation) -->
                        <template v-else>
                            <!-- QR Tab Panel -->
                            <div v-if="activeTab === 0" class="space-y-6">
                                <h2 class="text-xl font-bold text-green-700 mb-4">Escanea el código QR de la reservación
                                </h2>
                                <div class="flex justify-center mb-4">
                                    <button class="px-4 py-2 rounded-lg font-medium transition"
                                        :class="paused ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'"
                                        @click="paused = !paused" type="button">
                                        {{ paused ? 'Iniciar cámara' : 'Detener cámara' }}
                                    </button>
                                </div>
                                <QrcodeStream class="rounded-lg overflow-hidden border border-green-200"
                                    @detect="onDetect" :paused="paused" />
                                <div v-if="scanResult"
                                    class="mt-4 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">
                                    <div class="font-bold">Resultado del QR:</div>
                                    <div class="break-all">
                                        Reservación: {{ scanResult.reservationId }} <br />
                                        Email: {{ scanResult.email }} <br />
                                        Código: {{ scanResult.code }}
                                    </div>
                                    <div class="flex justify-center gap-4 mt-4">
                                        <button
                                            class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                                            @click="validateQrCode">
                                            Validar Reservación
                                        </button>
                                        <button
                                            class="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 font-medium"
                                            @click="cancelScan">
                                            Cancelar
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <!-- Manual Tab Panel -->
                            <div v-else class="space-y-6">
                                <h2 class="text-xl font-bold text-blue-700 mb-4">Buscar reservación</h2>
                                <form v-if="!foundReservation" @submit.prevent="searchReservation" class="space-y-6">
                                    <div>
                                        <label
                                            class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Correo
                                            electrónico</label>
                                        <input v-model="email" type="email" required placeholder="tucorreo@ejemplo.com"
                                            class="h-11 w-full rounded-lg bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs
             placeholder:text-gray-400 focus:outline-hidden focus:ring-3
             border border-gray-300 focus:border-brand-300 focus:ring-brand-500/10
             dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30
             dark:focus:border-brand-800" />
                                    </div>
                                    <div>
                                        <label
                                            class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Código
                                            de reservación</label>
                                        <input v-model="code" type="text" required placeholder="Código de reservación"
                                            class="h-11 w-full rounded-lg bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs
             placeholder:text-gray-400 focus:outline-hidden focus:ring-3
             border border-gray-300 focus:border-brand-300 focus:ring-brand-500/10
             dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30
             dark:focus:border-brand-800 uppercase tracking-widest" />
                                    </div>
                                    <button type="submit"
                                        class="w-full h-11 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
                                        :disabled="searching">
                                        {{ searching ? 'Buscando...' : 'Buscar reservación' }}
                                    </button>
                                </form>

                                <!-- Show details and actions after a search -->
                                <div v-else
                                    class="mt-4 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700 flex flex-col items-center">
                                    <div class="font-bold mb-2">Detalles de la reservación:</div>
                                    <div class="mb-2 text-gray-700 text-center">
                                        <span class="font-semibold">Correo:</span>
                                        <span class="font-mono">{{ foundReservation.email }}</span>
                                    </div>
                                    <div class="mb-2 text-gray-700 text-center">
                                        <span class="font-semibold">Reservation ID:</span>
                                        <span class="font-mono">{{ foundReservation.reservationId }}</span>
                                    </div>
                                    <div class="mb-2 text-gray-700 text-center">
                                        <span class="font-semibold">Código:</span>
                                        <span class="text-green-800 font-extrabold text-xl tracking-widest font-mono">{{
                                            foundReservation.code }}</span>
                                    </div>
                                    <div class="flex justify-center gap-4 mt-4">
                                        <button
                                            class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                                            @click="validateManualReservation">
                                            Validar reservación
                                        </button>
                                        <button
                                            class="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 font-medium"
                                            @click="cancelManual">
                                            Cancelar
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <!-- Result Message -->
                            <div v-if="validationMessage" :class="[
                                'mt-8 px-4 py-3 rounded-lg text-center text-lg font-semibold',
                                isValid ? 'bg-green-50 text-green-700 border border-green-300'
                                    : 'bg-red-50 text-red-700 border border-red-300'
                            ]">
                                {{ validationMessage }}
                            </div>
                        </template>
                    </div>
                </div>
            </div>
        </div>
    </AdminLayout>
</template>

<script setup>
import { ref } from "vue";
import AdminLayout from "@/components/layout/AdminLayout.vue";
import PageBreadcrumb from "@/components/common/PageBreadcrumb.vue";
import { QrcodeStream } from 'vue-qrcode-reader'
import { useReservationStore } from "@/stores/reservationStore";


const reservationStore = useReservationStore();
// State and logic for tabs and QR scan
const currentPageTitle = ref("Verificar Reserva");
const activeTab = ref(0);
const paused = ref(false);

const showQrInfo = ref(false);
const qrData = ref({ email: '', reservationId: '', code: '' });
const scanResult = ref("");
const isValid = ref(false);
const validationMessage = ref("");

// Manual search/validation state
const email = ref("");
const code = ref("");
const foundReservation = ref(null); // Holds the reservation found by manual search

function onDetect(detectedCodes) {
    if (detectedCodes && detectedCodes.length > 0) {
        scanResult.value = JSON.parse(detectedCodes[0].rawValue);
        validationMessage.value = "";
        isValid.value = false;
        paused.value = true;
    }
}

function cancelScan() {
    scanResult.value = "";
    paused.value = false;
    validationMessage.value = "";
    isValid.value = false;
}

async function validateQrCode() {
    let qr;
    try {
        qr = typeof scanResult.value === 'string' ? JSON.parse(scanResult.value) : scanResult.value;
        if (qr.email && qr.reservationId && qr.code) {
            qrData.value = qr;
            showQrInfo.value = true;
            paused.value = true;
        } else {
            validationMessage.value = "Faltan datos en el código QR.";
            isValid.value = false;
        }
    } catch {
        validationMessage.value = "El código QR no es válido.";
        isValid.value = false;
    }
}

// Manual reservation search
const searching = ref(false);
async function searchReservation() {
    validationMessage.value = "";
    isValid.value = false;
    foundReservation.value = null;
    searching.value = true;
    try {
        // Example API call:
        // const response = await Api.post('/api/reservations/search', { email: email.value, code: code.value });
        // if (response.data && response.data.reservation) {
        //   foundReservation.value = response.data.reservation;
        // } else {
        //   validationMessage.value = "Reservación no encontrada.";
        // }
        // DEMO ONLY: simulate a reservation found
        await new Promise(res => setTimeout(res, 600));
        foundReservation.value = {
            email: email.value,
            reservationId: 'RESERVATION_ID_PLACEHOLDER',
            code: code.value,
        };
    } catch (err) {
        validationMessage.value = "Ocurrió un error al buscar la reservación.";
    } finally {
        searching.value = false;
    }
}
function cancelManual() {
    foundReservation.value = null;
    validationMessage.value = "";
    isValid.value = false;
}
function validateManualReservation() {
    // Mark reservation as validated (call API if needed)
    isValid.value = true;
    validationMessage.value = "¡Reservación validada!";
    // Optionally, you can reset foundReservation here or after a short timeout
}
function resetQrScan() {
    showQrInfo.value = false;
    qrData.value = { email: '', reservationId: '', code: '' };
    scanResult.value = '';
    paused.value = false;
    email.value = '';
    code.value = '';
    foundReservation.value = null;
    validationMessage.value = '';
    isValid.value = false;
}
</script>
