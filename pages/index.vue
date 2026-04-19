<template>
  <div>Redirecting...</div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })
import { onMounted } from 'vue'

if (process.server) {
  navigateTo('/users')
} else {
  onMounted(() => {
    navigateTo('/users')
  })
}
</script>
