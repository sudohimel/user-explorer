<template>
  <div class="empty-state">
    <div class="empty-state-icon">
      <slot name="icon">∅</slot>
    </div>
    <h3 class="empty-state-title">{{ title }}</h3>
    <p class="empty-state-description">{{ description }}</p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps({
  title: { type: String, default: 'No Data Found' },
  description: {
    type: String,
    default: 'There are no records to display matching your criteria.',
  },
})
</script>
