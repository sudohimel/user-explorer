<template>
  <div>Redirecting...</div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  middleware: [
    async function () {
      const authStore = useAuthStore()
      if (!authStore.initialized) {
        await authStore.initialize()
      }
      if (authStore.isAuthenticated) {
        return navigateTo('/users')
      }
      return navigateTo('/auth/login')
    }
  ]
})
</script>
