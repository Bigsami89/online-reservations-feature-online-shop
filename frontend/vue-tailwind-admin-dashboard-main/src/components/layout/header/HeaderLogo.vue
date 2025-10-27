<template>
  <router-link to="/events" class="lg:hidden">
    <img class="dark:hidden w-[120px]" src="/images/logo/lapa-logo.png" alt="Logo" />
    <img class="hidden dark:block w-[120px]" src="/images/logo/lapa-logo.png" alt="Logo" />
  </router-link>
</template>

<script setup>
import { RouterLink } from 'vue-router'
</script>
