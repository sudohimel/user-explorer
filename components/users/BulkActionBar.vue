<template>
  <div v-if="count > 0" class="bulk-action-bar">
    <div class="flex items-center gap-4">
      <div class="avatar avatar-sm bg-primary text-white">
        {{ count }}
      </div>
      <span class="text-sm font-medium text-accent">
        {{ count }} user{{ count === 1 ? '' : 's' }} selected
      </span>
      <span v-if="isAllSelected" class="badge badge-accent">All records selected</span>
    </div>
    
    <div class="bulk-actions">
      <button class="btn btn-secondary btn-sm" @click="emit('export')" :disabled="loading">
        Export CSV
      </button>
      <button class="btn btn-danger btn-sm" @click="emit('delete')" :disabled="loading">
        Delete Selected
      </button>
      <button class="btn btn-ghost btn-icon btn-icon-sm ml-2" @click="emit('clear')" title="Clear selection" :disabled="loading">
        ✕
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps({
  count: { type: Number, required: true },
  isAllSelected: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['delete', 'export', 'clear'])
</script>
