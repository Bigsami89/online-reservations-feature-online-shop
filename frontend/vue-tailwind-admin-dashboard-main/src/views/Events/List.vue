<template>
    <AdminLayout>
        <PageBreadcrumb :pageTitle="currentPageTitle" />
        <div
            class="min-h-screen rounded-2xl border border-gray-200 bg-white px-2.5 py-3.5 dark:border-gray-800 dark:bg-white/[0.03] xl:px-4 xl:py-6">
            <div class="w-full flex flex-col md:flex-row md:flex-wrap items-center md:items-start">
                <div v-for="event in events?.data" :key="event._id" class="m-[10px]">
                    <EventCard :event="event" />
                </div>
            </div>
        </div>
    </AdminLayout>
</template>

<script setup>
import { onMounted, ref } from "vue";
import AdminLayout from "@/components/layout/AdminLayout.vue";
import PageBreadcrumb from "@/components/common/PageBreadcrumb.vue";
import EventCard from "@/components/cards/Card.vue";
import { useEventStore } from "@/stores/eventStore";

const { events, list } = useEventStore();
const currentPageTitle = ref("Listado de Eventos");

onMounted(() => {
    list();
})

</script>
<style></style>
