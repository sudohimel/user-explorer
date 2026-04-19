<template>
  <div class="toast-container">
    <transition-group name="toast">
      <div
        v-for="toast in filteredToasts"
        :key="toast.id"
        class="toast"
        :class="[`toast-${toast.type}`, { 'toast-leaving': toast.leaving }]"
        role="alert"
        aria-live="polite"
      >
        <div class="toast-icon-wrap">
          <span v-if="toast.type === 'success'">✓</span>
          <span v-else-if="toast.type === 'error'">✕</span>
          <span v-else-if="toast.type === 'warning'">!</span>
          <span v-else>i</span>
        </div>
        <div class="toast-body">
          <div class="toast-title">{{ toast.title }}</div>
          <div v-if="toast.message" class="toast-message">{{ toast.message }}</div>
        </div>
        <button
          class="toast-close"
          @click="remove(toast.id)"
          aria-label="Close"
        >
          ✕
        </button>
      </div>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
import { useToast } from '~/composables/useToast'

const { toasts, remove } = useToast()

const filteredToasts = computed(() => toasts.value)
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
