<template>
    <div class="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div class="max-w-full overflow-x-auto custom-scrollbar">
            <table class="min-w-full">
                <thead>
                    <tr class="border-b border-gray-200 dark:border-gray-700">
                        <th class="px-5 py-3 text-left w-2/11 sm:px-6">
                            <p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Evento</p>
                        </th>
                        <th class="px-5 py-3 text-left w-3/11 sm:px-6">
                            <p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Disponibilidad</p>
                        </th>
                        <!--<th class="px-5 py-3 text-left w-2/11 sm:px-6">
                            <p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Disponibilidad</p>
                        </th>-->
                        <th class="px-5 py-3 text-left w-2/11 sm:px-6">
                            <p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Status</p>
                        </th>
                        <th class="px-5 py-3 text-left w-2/11 sm:px-6">
                            <p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Acciones</p>
                        </th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                    <tr v-for="(event, index) in events.data" :key="index"
                        class="border-t border-gray-100 dark:border-gray-800">
                        <td class="px-5 py-4 sm:px-6">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 overflow-hidden rounded-full">
                                    <img :src="mainImage(event.images[0])" :alt="event.title" />
                                </div>
                                <div>
                                    <span class="block font-medium text-gray-800 text-theme-sm dark:text-white/90">
                                        {{ event.title }}
                                    </span>
                                    <span class="block text-gray-500 text-theme-xs dark:text-gray-400">
                                        {{ event.description }}
                                    </span>
                                </div>
                            </div>
                        </td>
                        <!--<td class="px-5 py-4 sm:px-6">
                            <p class="text-gray-500 text-theme-sm dark:text-gray-400">{{ user.project }}</p>
                        </td>-->
                        <td class="px-5 py-4 sm:px-6">
                            <div class="flex -space-x-2 text-white">
                                <div v-for="(timeSlot, timeSlotIndex) in event.timeSlots" :key="timeSlotIndex">
                                    Fecha: {{ dateFormat(timeSlot.time) }}
                                    <br /> Precio: ${{ timeSlot.price }} MXN
                                    <br />Disponibilidad: {{ timeSlot.remaining }}
                                </div>
                            </div>
                        </td>
                        <td class="px-5 py-4 sm:px-6">
                            <span :class="[
                                'rounded-full px-2 py-0.5 text-theme-xs font-medium',
                                {
                                    'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500':
                                        event.active === true,
                                    'bg-warning-50 text-red-700 dark:bg-warning-500/15 dark:text-warning-400':
                                        event.active === false
                                },
                            ]">
                                {{ event.active ? 'Activo' : 'Inactivo' }}
                            </span>
                        </td>
                        <td class="px-5 py-4 sm:px-6" @click="edit(event)">
                            <button class="edit-button">
                                <svg class="fill-current" width="18" height="18" viewBox="0 0 18 18" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" clip-rule="evenodd"
                                        d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z"
                                        fill="" />
                                </svg>
                                Edit
                            </button>
                            <button class="edit-button" @click="deleteEvent(event)">
                                <svg class="fill-current" width="18" height="18" viewBox="0 0 21 21" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path data-v-f8e13455="" fill-rule="evenodd" clip-rule="evenodd"
                                        d="M7.04142 4.29199C7.04142 3.04935 8.04878 2.04199 9.29142 2.04199H11.7081C12.9507 2.04199 13.9581 3.04935 13.9581 4.29199V4.54199H16.1252H17.166C17.5802 4.54199 17.916 4.87778 17.916 5.29199C17.916 5.70621 17.5802 6.04199 17.166 6.04199H16.8752V8.74687V13.7469V16.7087C16.8752 17.9513 15.8678 18.9587 14.6252 18.9587H6.37516C5.13252 18.9587 4.12516 17.9513 4.12516 16.7087V13.7469V8.74687V6.04199H3.8335C3.41928 6.04199 3.0835 5.70621 3.0835 5.29199C3.0835 4.87778 3.41928 4.54199 3.8335 4.54199H4.87516H7.04142V4.29199ZM15.3752 13.7469V8.74687V6.04199H13.9581H13.2081H7.79142H7.04142H5.62516V8.74687V13.7469V16.7087C5.62516 17.1229 5.96095 17.4587 6.37516 17.4587H14.6252C15.0394 17.4587 15.3752 17.1229 15.3752 16.7087V13.7469ZM8.54142 4.54199H12.4581V4.29199C12.4581 3.87778 12.1223 3.54199 11.7081 3.54199H9.29142C8.87721 3.54199 8.54142 3.87778 8.54142 4.29199V4.54199ZM8.8335 8.50033C9.24771 8.50033 9.5835 8.83611 9.5835 9.25033V14.2503C9.5835 14.6645 9.24771 15.0003 8.8335 15.0003C8.41928 15.0003 8.0835 14.6645 8.0835 14.2503V9.25033C8.0835 8.83611 8.41928 8.50033 8.8335 8.50033ZM12.9168 9.25033C12.9168 8.83611 12.581 8.50033 12.1668 8.50033C11.7526 8.50033 11.4168 8.83611 11.4168 9.25033V14.2503C11.4168 14.6645 11.7526 15.0003 12.1668 15.0003C12.581 15.0003 12.9168 14.6645 12.9168 14.2503V9.25033Z"
                                        fill=""></path>
                                </svg>
                                Delete
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>

    <!-- MODAL HERE -->
    <ConfirmDeletion v-if="showModal" :fullScreenBackdrop="true" @close="showModal = false">
        <template #body>
            <div class="bg-white dark:bg-gray-900 rounded-2xl p-6 min-w-[300px] relative text-white">
                <button
                    class="absolute top-3 right-3 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl"
                    @click="closeModal">&times;</button>
                <h2 class="text-lg font-semibold mb-2">¿Realmente deseas eliminar este evento?</h2>
                <p class="mb-4">Si decides eliminar este evento ya no podras recuperarlo más adelante.</p>
                <div class="flex justify-center gap-4 mt-6">
                    <button class="px-4 py-2 bg-green-500 text-white rounded" @click="confirmDeletion">
                        Confirmar
                    </button>
                    <button class="px-4 py-2 bg-red-500 text-white rounded" @click="closeModal">
                        Cancelar
                    </button>
                </div>
            </div>
        </template>
    </ConfirmDeletion>
</template>

<script setup>
import moment from 'moment'
import { onMounted, ref } from "vue";
import router from '@/router';
import { useEventStore } from "@/stores/eventStore";
import { S3_DOMAIN } from "@/services/api-constants";
import ConfirmDeletion from "@/components/ui/Modal.vue";

const eventToBeDelete = ref(null);
const showModal = ref(false);
const { events, list, remove, set } = useEventStore();

onMounted(() => {
    list();
})

const mainImage = (image) => {
    return S3_DOMAIN + image;
};

const dateFormat = (time) => {
    return moment(time)
        .locale('es')
        .format('D [de] MMMM [de] YYYY [a las] HH:mm')
}

const edit = (event) => {
    set(event);
    router.push('/admin/edit-event')
};

const deleteEvent = (event) => {
    showModal.value = true;
    eventToBeDelete.value = event;
};

const confirmDeletion = () => {
    if (!eventToBeDelete.value) return;
    remove(eventToBeDelete.value._id);
}

const closeModal = () => {
    showModal.value = false;
}

</script>

<style scoped>
/* Add any additional styles here if needed */
</style>
