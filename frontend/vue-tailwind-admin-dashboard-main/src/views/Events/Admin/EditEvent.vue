<template>
    <AdminLayout>
        <PageBreadcrumb :pageTitle="currentPageTitle" />
        <div
            class="min-h-screen rounded-2xl border border-gray-200 bg-white px-5 py-7 dark:border-gray-800 dark:bg-white/[0.03] xl:px-10 xl:py-12">
            <div class="mx-auto w-full text-left">
                <EditEventForm :currentEvent="currentEvent" :submit="update"></EditEventForm>
            </div>
        </div>
    </AdminLayout>
</template>
<script setup>
import { ref } from "vue";
import AdminLayout from "@/components/layout/AdminLayout.vue";
import PageBreadcrumb from "@/components/common/PageBreadcrumb.vue";
import EditEventForm from "@/components/forms/Event/Form.vue";
import { useEventStore } from "@/stores/eventStore";

const { currentEvent, update } = useEventStore();
const currentPageTitle = ref("Editar Evento");

</script>