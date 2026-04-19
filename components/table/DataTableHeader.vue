<template>
  <thead class="table-head">
    <tr ref="headerRow">
      <th v-if="selectable" style="width: 100px; cursor: pointer" @click="emit('toggle-select-all')" title="Select All">
        <label class="checkbox-wrapper pointer-events-none">
          <input
            type="checkbox"
            style="display:none;"
            :checked="isAllSelected"
            :indeterminate="isIndeterminate"
          />
          <div class="checkbox" :class="{ checked: isAllSelected, indeterminate: !isAllSelected && isIndeterminate }">
            <span v-if="isAllSelected" style="color:white;font-size:12px;">✓</span>
            <span v-else-if="isIndeterminate" style="color:white;font-size:12px;">-</span>
          </div>
          <span style="font-size:11px; margin-left:4px;">All</span>
        </label>
      </th>
      
      <th
        v-for="col in columns"
        :key="col.key"
        :data-id="col.key"
        :class="{ sortable: col.sortable, sorted: sortCol === col.key }"
        @click="col.sortable ? handleSort(col.key) : null"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span>{{ col.label }}</span>
            <span v-if="col.sortable && sortCol === col.key">
              {{ sortDir === 'asc' ? '↑' : '↓' }}
            </span>
          </div>
          <!-- Drag Handle -->
          <div class="drag-handle p-1" @click.stop title="Drag to reorder">
            ⋮⋮
          </div>
        </div>
      </th>
      
      <th v-if="$slots.actions" style="width: 80px;"></th>
    </tr>
  </thead>
</template>

<script setup lang="ts">
import Sortable from 'sortablejs'

const props = defineProps({
  columns: { type: Array as PropType<any[]>, required: true },
  sortCol: { type: String, default: '' },
  sortDir: { type: String, default: 'asc' },
  selectable: { type: Boolean, default: false },
  isAllSelected: { type: Boolean, default: false },
  isIndeterminate: { type: Boolean, default: false },
})

const emit = defineEmits(['update:sort', 'toggle-select-all', 'reorder'])

const headerRow = ref<HTMLElement | null>(null)
let sortable: Sortable | null = null

function handleSort(key: string) {
  emit('update:sort', key)
}

onMounted(() => {
  if (headerRow.value && process.client) {
    sortable = new Sortable(headerRow.value, {
      animation: 150,
      handle: '.drag-handle',
      ghostClass: 'sortable-ghost',
      chosenClass: 'sortable-chosen',
      onEnd: (evt) => {
        if (evt.oldIndex === evt.newIndex) return
        
        // Offset for the checkbox column if selectable is true
        const offset = props.selectable ? 1 : 0
        
        const oldIdx = evt.oldIndex !== undefined ? evt.oldIndex - offset : -1
        const newIdx = evt.newIndex !== undefined ? evt.newIndex - offset : -1
        
        if (oldIdx >= 0 && newIdx >= 0) {
          const newOrder = [...props.columns]
          const [movedItem] = newOrder.splice(oldIdx, 1)
          newOrder.splice(newIdx, 0, movedItem)
          
          emit('reorder', newOrder.map(c => c.key))
        }
      }
    })
  }
})

onUnmounted(() => {
  if (sortable) sortable.destroy()
})
</script>
