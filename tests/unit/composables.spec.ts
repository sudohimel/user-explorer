import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref, nextTick } from 'vue'
import { useSearch } from '~/composables/useSearch'
import { useSelection } from '~/composables/useSelection'
import { useStateHistory } from '~/composables/useStateHistory'

describe('useSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  it('debounces input changes', async () => {
    const { rawQuery, debouncedQuery } = useSearch('', 300)
    
    rawQuery.value = 'test'
    await nextTick() // Flush watcher
    expect(debouncedQuery.value).toBe('') // Should not update immediately
    
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(debouncedQuery.value).toBe('') // Still not updated

    vi.advanceTimersByTime(150)
    await nextTick()
    expect(debouncedQuery.value).toBe('test') // Updated after full 300ms
  })
})

describe('useSelection', () => {
  it('handles logical select-all with excluded IDs pattern', () => {
    const totalCount = ref(10)
    const { state, toggle, selectAll, isSelected, selectedCount } = useSelection(totalCount)

    selectAll()
    expect(state.isAllSelected).toBe(true)
    expect(selectedCount.value).toBe(10)
    
    // Deselect one item while in "Select All" mode
    toggle('item-1')
    
    expect(state.excludedIds.has('item-1')).toBe(true)
    expect(isSelected('item-1')).toBe(false)
    expect(selectedCount.value).toBe(9) // 10 total - 1 excluded
  })

  it('handles individual selections', () => {
    const totalCount = ref(10)
    const { state, toggle, isSelected, selectedCount } = useSelection(totalCount)

    expect(state.isAllSelected).toBe(false)
    
    toggle('item-1')
    toggle('item-2')
    
    expect(isSelected('item-1')).toBe(true)
    expect(selectedCount.value).toBe(2)
  })
})

describe('useStateHistory', () => {
  it('navigates history correctly', () => {
    let state = { q: 'one', role: '' }
    
    const { snapshot, undo, redo, canUndo } = useStateHistory(
      () => state,
      (s) => state = s
    )
    
    // Default state not snapshot'd initially - let's snapshot
    snapshot()
    
    // Change 1
    state.q = 'two'
    snapshot()
    
    // Change 2
    state.q = 'three'
    snapshot()
    
    expect(canUndo.value).toBe(true)
    
    undo()
    expect(state.q).toBe('two')
    
    undo()
    expect(state.q).toBe('one')
    
    redo()
    expect(state.q).toBe('two')
  })
})
