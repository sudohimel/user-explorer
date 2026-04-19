<template>
  <div class="error-state">
    <div class="error-state-icon">!</div>
    <h3 class="text-xl font-bold">{{ title }}</h3>
    <p class="text-secondary">{{ message }}</p>
    <button v-if="retry" class="btn btn-primary mt-4" @click="$emit('retry')">
      Try Again
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps({
  title: { type: String, default: 'Something went wrong' },
  message: { type: String, required: true },
  retry: { type: Boolean, default: true },
})
defineEmits(['retry'])
</script>
