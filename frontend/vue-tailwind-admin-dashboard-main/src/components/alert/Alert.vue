<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'

const props = defineProps<{
    variant: 'success' | 'warning' | 'error' | 'info'
    title: string
    message: string
    showLink?: boolean
    linkHref?: string
    linkText?: string
}>()
const emit = defineEmits(['close'])
</script>

<template>
    <div :class="[
        'rounded-lg shadow-lg p-4 min-w-[300px] border',
        {
            'bg-green-100 border-green-400 text-green-800': variant === 'success',
            'bg-yellow-100 border-yellow-400 text-yellow-800': variant === 'warning',
            'bg-red-100 border-red-400 text-red-800': variant === 'error',
            'bg-blue-100 border-blue-400 text-blue-800': variant === 'info',
        }
    ]">
        <div class="flex justify-between items-start">
            <div>
                <div class="font-bold text-lg">{{ title }}</div>
                <div>{{ message }}</div>
                <a v-if="showLink" :href="linkHref" class="text-sm underline" target="_blank" rel="noopener">
                    {{ linkText || 'More info' }}
                </a>
            </div>
            <button @click="emit('close')" class="ml-4 text-xl leading-none">&times;</button>
        </div>
    </div>
</template>
