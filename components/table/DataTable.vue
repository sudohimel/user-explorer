<template>
  <div class="table-container">
    <table class="table table-desktop">
      <DataTableHeader
        :columns="columns"
        :sort-col="sortCol"
        :sort-dir="sortDir"
        :is-all-selected="isAllSelected"
        :is-indeterminate="isIndeterminate"
        :selectable="selectable"
        @update:sort="emit('update:sort', $event)"
        @toggle-select-all="emit('toggle-select-all')"
        @reorder="emit('reorder', $event)"
      />
      
      <!-- Virtual Scroller for body -->
      <RecycleScroller
        v-if="data.length > 0 && !loading"
        class="custom-scroller"
        :items="data"
        :item-size="65"
        key-field="id"
        list-tag="tbody"
        item-tag="tr"
        v-slot="{ item }"
      >
        <td v-if="selectable" style="width: 100px;">
          <label class="checkbox-wrapper p-3">
            <input
              type="checkbox"
              style="display:none;"
              :checked="isRowSelected(item.id)"
              @change="emit('toggle-row', item.id)"
            />
            <div class="checkbox" :class="{ checked: isRowSelected(item.id) }">
              <span v-if="isRowSelected(item.id)" style="color:white;font-size:12px;">✓</span>
            </div>
          </label>
        </td>
        
        <td v-for="col in columns" :key="col.key">
          <div class="truncate" :title="item[col.key as keyof typeof item]">
            <slot :name="`cell-${col.key}`" :item="item" :value="item[col.key as keyof typeof item]">
              {{ item[col.key as keyof typeof item] }}
            </slot>
          </div>
        </td>
        
        <td v-if="$slots.actions" style="width: 80px; text-align: right;">
          <slot name="actions" :item="item" />
        </td>
      </RecycleScroller>
      
      <tbody v-else-if="loading && data.length === 0">
        <tr v-for="i in 10" :key="`skeleton-${i}`">
          <td v-if="selectable" style="width: 100px;">
            <div class="skeleton" style="width: 18px; height: 18px; border-radius: 4px;"></div>
          </td>
          <td v-for="col in columns" :key="`skel-${col.key}`">
            <div class="skeleton skeleton-text" :style="{ width: Math.random() * 40 + 40 + '%' }"></div>
          </td>
          <td v-if="$slots.actions"></td>
        </tr>
      </tbody>
    </table>

    <div v-if="data.length === 0 && !loading" class="p-8">
      <slot name="empty">
        <EmptyState />
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RecycleScroller } from 'vue-virtual-scroller'

export interface ColumnDefinition {
  key: string
  label: string
  sortable?: boolean
}

const props = defineProps({
  columns: { type: Array as PropType<ColumnDefinition[]>, required: true },
  data: { type: Array as PropType<any[]>, required: true },
  loading: { type: Boolean, default: false },
  selectable: { type: Boolean, default: false },
  isAllSelected: { type: Boolean, default: false },
  isIndeterminate: { type: Boolean, default: false },
  sortCol: { type: String, default: '' },
  sortDir: { type: String, default: 'asc' },
  selectedIds: { type: Set as PropType<Set<string>>, default: () => new Set() },
  excludedIds: { type: Set as PropType<Set<string>>, default: () => new Set() },
})

const emit = defineEmits([
  'update:sort',
  'toggle-select-all',
  'toggle-row',
  'reorder'
])

function isRowSelected(id: string) {
  if (props.isAllSelected) {
    return !props.excludedIds.has(id)
  }
  return props.selectedIds.has(id)
}
</script>

<style>
/* Remove vue-virtual-scroller specific absolute positioning constraints for tables */
.custom-scroller {
  height: 600px; /* Fixed height for virtualization to work */
  max-height: calc(100vh - 250px);
}
.custom-scroller tbody {
  display: block;
  position: relative;
}
.custom-scroller tr {
  display: table;
  width: 100%;
  table-layout: fixed;
}
</style>
