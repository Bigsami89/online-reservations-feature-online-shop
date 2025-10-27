<template>
    <AdminLayout>
        <PageBreadcrumb :pageTitle="currentPageTitle" />
        <div class="space-y-5 sm:space-y-6">
            <ComponentCard title="Lista de usuarios">
                <AdminEventsTable />
            </ComponentCard>
        </div>
    </AdminLayout>
</template>
<script setup>
import { ref } from "vue";
import PageBreadcrumb from "@/components/common/PageBreadcrumb.vue";
import AdminLayout from "@/components/layout/AdminLayout.vue";
import ComponentCard from "@/components/common/ComponentCard.vue";
import AdminEventsTable from "@/components/tables/AdminUsers.vue";

const currentPageTitle = ref("Administración de usuarios");

</script>
