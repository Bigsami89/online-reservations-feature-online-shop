<template>
  <ThemeProvider>
    <SidebarProvider>
      <RouterView />
    </SidebarProvider>
    <!-- Place the alert stack here, after all layout/content -->
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-3 items-end" style="min-width: 320px;">
      <Alert v-for="alert in alertStore.alerts" :key="alert.id" :variant="alert.type" :title="alert.title"
        :message="alert.message" @close="removeAlert(alert.id)" />
    </div>
  </ThemeProvider>
</template>

<script setup lang="ts">
import ThemeProvider from './components/layout/ThemeProvider.vue'
import SidebarProvider from './components/layout/SidebarProvider.vue'
import Alert from '@/components/alert/Alert.vue'
import { alertStore, removeAlert } from '@/stores/alertStore'
</script>
