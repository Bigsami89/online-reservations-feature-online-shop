<!-- BuyTicketsModal.vue -->
<template>
    <Teleport to="body">
        <div v-if="showModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
            <div
                class="bg-white dark:bg-gray-900 rounded-2xl p-6 min-w-[340px] max-w-sm shadow-xl relative text-gray-900 dark:text-white">
                <!-- Close button -->
                <button
                    class="absolute top-3 right-3 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl"
                    @click="cancel">&times;</button>

                <!-- Title -->
                <h2 class="text-lg font-semibold mb-2">Reserva tu horario</h2>
                <p class="mb-4 text-sm">
                    Elige el horario, cantidad de boletos y proporciona tu correo electrónico para recibir tus boletos.
                </p>

                <!-- Timeslots list -->
                <div class="mb-4">
                    <label class="block mb-1 font-medium text-sm">Horario disponible:</label>
                    <div class="space-y-2">
                        <label v-for="slot in event.timeSlots" :key="slot._id"
                            class="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
                            <input type="radio" name="timeslot" :value="slot._id" v-model="selectedSlotId"
                                :disabled="slot.remaining === 0" />
                            <span class="flex-1">
                                <span class="font-semibold">
                                    {{ moment(slot.time).format('dddd, MMM D, h:mm A') }}
                                </span>
                                <span class="ml-2 text-xs text-gray-500">
                                    Cupos restantes: {{ slot.remaining }}
                                </span>
                                <span class="ml-2 text-xs text-green-600 dark:text-green-400">
                                    ${{ slot.price }} por boleto
                                </span>
                            </span>
                        </label>
                    </div>
                </div>

                <!-- Tickets quantity -->
                <div class="mb-4">
                    <label class="block mb-1 font-medium text-sm">Cantidad de boletos:</label>
                    <input v-model.number="quantity" type="number" min="1" :max="selectedSlot?.remaining || 1"
                        class="w-full rounded-lg border-gray-300 dark:bg-gray-800 dark:border-gray-700 p-2 text-gray-900 dark:text-white"
                        :disabled="!selectedSlot" />
                    <span class="block text-xs text-gray-500 mt-1">
                        Máximo {{ selectedSlot?.remaining || 0 }} boletos disponibles
                    </span>
                </div>

                <!-- Fullname input -->
                <div class="mb-4">
                    <label class="block mb-1 font-medium text-sm">Nombre completo:</label>
                    <input v-model="fullname" type="text" required
                        class="w-full rounded-lg border-gray-300 dark:bg-gray-800 dark:border-gray-700 p-2 text-gray-900 dark:text-white"
                        placeholder="Tu nombre completo" />
                </div>

                <!-- Email input -->
                <div class="mb-6">
                    <label class="block mb-1 font-medium text-sm">Correo electrónico:</label>
                    <input v-model="email" type="email" required
                        class="w-full rounded-lg border-gray-300 dark:bg-gray-800 dark:border-gray-700 p-2 text-gray-900 dark:text-white"
                        placeholder="tucorreo@ejemplo.com" />
                </div>

                <!-- Actions -->
                <div class="flex justify-between gap-4">
                    <button
                        class="cursor-pointer px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium flex-1 transition"
                        :disabled="!canConfirm" @click="buyTickets()">
                        Confirmar
                    </button>
                    <button
                        class="cursor-pointer px-4 py-2 bg-gray-300 hover:bg-gray-400 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-white rounded-lg font-medium flex-1 transition"
                        @click="cancel()">
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import moment from 'moment'

const props = defineProps({
    showModal: Boolean,
    event: Object,
})

const emit = defineEmits(['close', 'confirm'])

const selectedSlotId = ref(null)
const quantity = ref(1)
const email = ref('')
const fullname = ref('');

// Compute the selected timeslot object
const selectedSlot = computed(() => props.event?.timeSlots.find(s => s._id === selectedSlotId.value))

// Watch: when timeslot changes, reset quantity
watch(selectedSlot, (slot) => {
    if (slot) quantity.value = 1
})

// Can confirm button be clicked?
const canConfirm = computed(() =>
    selectedSlot.value &&
    quantity.value > 0 &&
    quantity.value <= (selectedSlot.value?.remaining || 0) &&
    /\S+@\S+\.\S+/.test(email.value) &&
    fullname.value.trim().length > 0
)

// Close modal
function cancel() {
    emit('close')
}

// Confirm and emit reservation details
function buyTickets() {
    if (canConfirm.value) {
        emit('confirm', {
            timeslotId: selectedSlotId.value,
            quantity: quantity.value,
            email: email.value,
            fullname: fullname.value,
            eventId: props.event._id
        })
    }
}
</script>
