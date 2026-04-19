<template>
  <div
    class="user-card-mobile"
    :class="{ selected }"
    @click="selectable ? emit('toggle') : null"
  >
    <div class="flex items-start justify-between mb-4">
      <div class="flex items-center gap-3">
        <div v-if="selectable" @click.stop class="pt-1">
          <label class="checkbox-wrapper">
            <input
              type="checkbox"
              style="display:none;"
              :checked="selected"
              @change="emit('toggle')"
            />
            <div class="checkbox" :class="{ checked: selected }">
              <span v-if="selected" style="color:white;font-size:12px;">✓</span>
            </div>
          </label>
        </div>
        <div class="avatar avatar-lg">
          <img :src="user.avatarThumb" :alt="user.name" loading="lazy" />
        </div>
        <div>
          <div class="font-bold text-lg leading-tight">{{ user.name }}</div>
          <div class="text-sm text-secondary">{{ user.email }}</div>
        </div>
      </div>
      <div>
        <span class="badge" :class="statusBadgeClass">{{ user.status }}</span>
      </div>
    </div>
    
    <div class="grid grid-cols-2 gap-3 text-sm">
      <div>
        <div class="text-xs text-muted mb-1 uppercase tracking-wider">Role</div>
        <div class="font-medium">{{ user.role }}</div>
      </div>
      <div>
        <div class="text-xs text-muted mb-1 uppercase tracking-wider">Location</div>
        <div class="truncate" :title="user.location">{{ user.location }}</div>
      </div>
      <div>
        <div class="text-xs text-muted mb-1 uppercase tracking-wider">Age / Gender</div>
        <div>{{ user.age }} • <span class="capitalize">{{ user.gender }}</span></div>
      </div>
      <div>
        <div class="text-xs text-muted mb-1 uppercase tracking-wider">Nationality</div>
        <div>{{ user.nationality }}</div>
      </div>
    </div>
    
    <div v-if="$slots.actions" class="mt-4 pt-4 border-t border-[var(--color-border)] flex justify-end gap-2">
      <slot name="actions" :item="user" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { User } from '~/schemas/user.schema'

const props = defineProps({
  user: { type: Object as PropType<User>, required: true },
  selected: { type: Boolean, default: false },
  selectable: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle'])

const statusBadgeClass = computed(() => {
  switch (props.user.status) {
    case 'Active': return 'badge-success'
    case 'Inactive': return 'badge-danger'
    case 'Pending': return 'badge-warning'
    default: return 'badge-neutral'
  }
})
</script>
