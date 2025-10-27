<template>
    <form @submit.prevent="handleSubmit" class="space-y-12">
        <!-- ACTIVE/INACTIVE SELECT -->
        <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Estado</label>
            <select v-model="formData.active"
                class="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90">
                <option :value="true">Activo</option>
                <option :value="false">Inactivo</option>
            </select>
        </div>
        <!-- TITLE -->
        <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Titulo</label>
            <input type="text" v-model="formData.title" placeholder="Titulo del evento" :class="[
                'h-11 w-full rounded-lg bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30',
                !formData.title
                    ? 'border border-error-300 focus:border-error-300 focus:ring-error-500/10 dark:border-error-700 dark:focus:border-error-800'
                    : 'border border-gray-300 focus:border-brand-300 focus:ring-brand-500/10 dark:border-gray-700 dark:focus:border-brand-800',
            ]" />
            <p v-show="!formData.title" class="mt-1.5 text-theme-xs text-error-500">Ingresa un título correcto</p>
        </div>

        <!-- DESCRIPTION -->
        <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Descripción</label>
            <textarea v-model="formData.description" placeholder="Ingresa una descripción ..." rows="6" :class="[
                'w-full rounded-lg bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30',
                !formData.description
                    ? 'border border-error-300 focus:border-error-300 focus:ring-error-500/10 dark:border-error-700 dark:focus:border-error-800'
                    : 'border-gray-300 focus:border-blue-400 focus:ring-blue-200/10 dark:border-gray-700 dark:focus:border-blue-800',
            ]" />
            <p v-show="!formData.description" class="mt-1.5 text-theme-xs text-error-500">Ingresa una descripción
                correcta</p>
        </div>

        <!-- LOCATION -->
        <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Lugar (ubicación del
                evento)</label>
            <input type="text" v-model="formData.location" placeholder="Ej. Auditorio Nacional" :class="[
                'h-11 w-full rounded-lg bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30',
                !formData.location
                    ? 'border border-error-300 focus:border-error-300 focus:ring-error-500/10 dark:border-error-700 dark:focus:border-error-800'
                    : 'border border-gray-300 focus:border-brand-300 focus:ring-brand-500/10 dark:border-gray-700 dark:focus:border-brand-800',
            ]" />
            <p v-show="!formData.location" class="mt-1.5 text-theme-xs text-error-500">Ingresa el lugar del evento</p>
        </div>

        <!-- FILE UPLOADER -->
        <Dropzone :images="formData.images" @file-uploaded="handleFileUploaded" @file-removed="handleFileRemoved" />

        <!-- TIME SELECTOR -->
        <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Selecciona los
                horarios</label>
            <div class="relative flex space-x-2 items-center">
                <flat-pickr v-model="time" :config="flatpickrTimeConfig"
                    class="dark:bg-dark-900 h-11 w-full appearance-none rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                    placeholder="Selecciona la hora" />
                <input type="number" v-model.number="capacity" min="1" placeholder="Capacidad"
                    class="h-11 w-32 rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm shadow-theme-xs dark:border-gray-700 dark:bg-gray-900 dark:text-white/90" />
                <input type="number" v-model.number="price" min="0" placeholder="Precio"
                    class="h-11 w-32 rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm shadow-theme-xs dark:border-gray-700 dark:bg-gray-900 dark:text-white/90" />
                <button @click.prevent="addTime"
                    class="h-11 px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 shadow-theme-xs">
                    Añadir
                </button>
            </div>
            <div class="mt-4 space-y-2">
                <div v-for="(slot, index) in formData.timeSlots" :key="index"
                    class="flex justify-between items-center rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 dark:bg-gray-800 dark:border-gray-700">
                    <span class="text-white">{{ slot.time }} - Capacidad: {{ slot.capacity }} - Precio: ${{ slot.price
                    }}</span>
                    <button @click="removeTime(index)" class="text-error-500 hover:text-error-600">
                        Eliminar
                    </button>
                </div>
            </div>
        </div>

        <button class="mt-6 bg-brand-500 text-white px-6 py-2 rounded-lg hover:bg-brand-600" type="submit">
            {{ props.currentEvent ? 'Actualizar' : 'Crear' }}
        </button>
    </form>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import flatPickr from 'vue-flatpickr-component'
import 'flatpickr/dist/flatpickr.css'
import Dropzone from '@/components/dropzone/Dropzone.vue'
import router from '@/router'

// Props: currentEvent (object|null), submit (function)
const props = defineProps({
    currentEvent: {
        type: Object,
        default: null,
    },
    submit: {
        type: Function,
        required: true,
    }
})

const formData = reactive({
    title: '',
    description: '',
    location: '',
    images: [],
    timeSlots: [],
    active: true
})

const time = ref(null)
const capacity = ref(1)
const price = ref(0)

// Sync form with props.currentEvent for editing/updating
watch(
    () => props.currentEvent,
    (event) => {
        if (event) {
            formData.title = event.title || ''
            formData.description = event.description || ''
            formData.location = event.location || ''   
            formData.images = event.images ? [...event.images] : []
            formData.timeSlots = event.timeSlots ? [...event.timeSlots] : []
            formData.active = typeof event.active === 'boolean' ? event.active : true
        } else {
            formData.title = ''
            formData.description = ''
            formData.location = ''    
            formData.images = []
            formData.timeSlots = []
            formData.active = true
        }
    },
    { immediate: true }
)

const flatpickrTimeConfig = {
    enableTime: true,
    noCalendar: false,
    dateFormat: 'Y-m-d H:i',
    time_24hr: true,
    minuteIncrement: 1,
}

function addTime() {
    if (time.value && capacity.value > 0) {
        formData.timeSlots.push({
            time: time.value,
            capacity: capacity.value,
            price: price.value
        })
        time.value = null
        capacity.value = 1
        price.value = 0
    }
}

function removeTime(index) {
    formData.timeSlots.splice(index, 1)
}

function handleFileUploaded(s3Key) {
    formData.images.push(s3Key)
}

function handleFileRemoved(s3Key) {
    formData.images = formData.images.filter(img => img !== s3Key)
}

async function handleSubmit() {
    // Use a copy so the parent can't accidentally mutate this
    const ok = await props.submit({
        ...formData,
        timeSlots: [...formData.timeSlots],
    })
    if (ok) return router.push('/admin/events');
}
</script>
