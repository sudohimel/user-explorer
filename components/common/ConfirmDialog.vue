<template>
  <Teleport to="body">
    <div v-if="modelValue" class="modal-overlay" @mousedown.self="cancel">
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2 class="modal-title">{{ title }}</h2>
        </div>
        <div class="modal-body">
          <slot>{{ message }}</slot>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" @click="cancel" :disabled="loading">
            Cancel
          </button>
          <button
            class="btn"
            :class="[danger ? 'btn-danger' : 'btn-primary', { 'btn-loading': loading }]"
            :disabled="loading"
            @click="confirm"
          >
            <span class="btn-text">{{ confirmText }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const props = defineProps({
  modelValue: Boolean,
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmText: { type: String, default: 'Confirm' },
  danger: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

function cancel() {
  if (props.loading) return
  emit('update:modelValue', false)
  emit('cancel')
}

function confirm() {
  emit('confirm')
}

// Global escape key handler mapping
onMounted(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && props.modelValue) {
      cancel()
    }
  }
  document.addEventListener('keydown', handler)
  onUnmounted(() => document.removeEventListener('keydown', handler))
})
</script>
