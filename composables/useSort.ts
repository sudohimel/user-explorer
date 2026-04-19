// Multi-column sorting composable

export type SortDir = 'asc' | 'desc'

export interface SortState {
  column: string
  direction: SortDir
}

export function useSort(defaultColumn = '', defaultDir: SortDir = 'asc') {
  const sort = ref<SortState>({
    column: defaultColumn,
    direction: defaultDir,
  })

  function toggle(column: string) {
    if (sort.value.column === column) {
      sort.value = {
        column,
        direction: sort.value.direction === 'asc' ? 'desc' : 'asc',
      }
    } else {
      sort.value = { column, direction: 'asc' }
    }
  }

  function reset() {
    sort.value = { column: defaultColumn, direction: defaultDir }
  }

  function isSorted(column: string, dir?: SortDir): boolean {
    if (sort.value.column !== column) return false
    if (dir) return sort.value.direction === dir
    return true
  }

  function sortFn<T>(a: T, b: T): number {
    if (!sort.value.column) return 0
    const col = sort.value.column as keyof T
    const valA = a[col]
    const valB = b[col]

    let cmp = 0
    if (typeof valA === 'string' && typeof valB === 'string') {
      cmp = valA.localeCompare(valB)
    } else if (typeof valA === 'number' && typeof valB === 'number') {
      cmp = valA - valB
    } else {
      cmp = String(valA).localeCompare(String(valB))
    }

    return sort.value.direction === 'asc' ? cmp : -cmp
  }

  return { sort, toggle, reset, isSorted, sortFn }
}
