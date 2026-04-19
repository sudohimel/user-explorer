// Selection composable using isAllSelected + excludedIds pattern
// Works across the ENTIRE dataset (including unloaded rows)

export interface SelectionState {
  isAllSelected: boolean
  selectedIds: Set<string>   // used when isAllSelected = false
  excludedIds: Set<string>   // used when isAllSelected = true
}

export function useSelection(totalCount: Ref<number>) {
  const state = reactive<SelectionState>({
    isAllSelected: false,
    selectedIds: new Set(),
    excludedIds: new Set(),
  })

  // Total selected count (works across full dataset)
  const selectedCount = computed(() => {
    if (state.isAllSelected) {
      return totalCount.value - state.excludedIds.size
    }
    return state.selectedIds.size
  })

  const hasSelection = computed(() => selectedCount.value > 0)

  const isIndeterminate = computed(() => {
    if (state.isAllSelected) return state.excludedIds.size > 0
    return state.selectedIds.size > 0 && state.selectedIds.size < totalCount.value
  })

  function isSelected(id: string): boolean {
    if (state.isAllSelected) {
      return !state.excludedIds.has(id)
    }
    return state.selectedIds.has(id)
  }

  function toggle(id: string) {
    if (state.isAllSelected) {
      if (state.excludedIds.has(id)) {
        state.excludedIds.delete(id)
      } else {
        state.excludedIds.add(id)
        // If all excluded, deselect all
        if (state.excludedIds.size >= totalCount.value) {
          deselectAll()
        }
      }
    } else {
      if (state.selectedIds.has(id)) {
        state.selectedIds.delete(id)
      } else {
        state.selectedIds.add(id)
        // If all individually selected, switch to isAllSelected
        if (state.selectedIds.size >= totalCount.value) {
          selectAll()
        }
      }
    }
  }

  function selectAll() {
    state.isAllSelected = true
    state.excludedIds.clear()
    state.selectedIds.clear()
  }

  function deselectAll() {
    state.isAllSelected = false
    state.selectedIds.clear()
    state.excludedIds.clear()
  }

  // Select all visible rows on the current page
  function selectPage(ids: string[]) {
    if (state.isAllSelected) {
      ids.forEach((id) => state.excludedIds.delete(id))
    } else {
      ids.forEach((id) => state.selectedIds.add(id))
    }
  }

  // Deselect only visible rows
  function deselectPage(ids: string[]) {
    if (state.isAllSelected) {
      ids.forEach((id) => state.excludedIds.add(id))
    } else {
      ids.forEach((id) => state.selectedIds.delete(id))
    }
  }

  function isPageAllSelected(pageIds: string[]): boolean {
    return pageIds.every((id) => isSelected(id))
  }

  // Get selected IDs from a concrete list (for operations on loaded data)
  function getSelectedFromList(allIds: string[]): string[] {
    return allIds.filter((id) => isSelected(id))
  }

  return {
    state,
    selectedCount,
    hasSelection,
    isIndeterminate,
    isSelected,
    toggle,
    selectAll,
    deselectAll,
    selectPage,
    deselectPage,
    isPageAllSelected,
    getSelectedFromList,
  }
}
