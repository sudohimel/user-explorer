// Multi-filter composable

export interface FilterState {
  gender: string
  nationality: string
  status: string
  role: string
}

const defaultFilters: FilterState = {
  gender: '',
  nationality: '',
  status: '',
  role: '',
}

export function useFilters(initial: Partial<FilterState> = {}) {
  const filters = ref<FilterState>({ ...defaultFilters, ...initial })

  function setFilter<K extends keyof FilterState>(key: K, value: string) {
    filters.value[key] = value
  }

  function reset() {
    filters.value = { ...defaultFilters }
  }

  const hasActiveFilters = computed(() => {
    return Object.values(filters.value).some((v) => v !== '')
  })

  const activeCount = computed(() => {
    return Object.values(filters.value).filter((v) => v !== '').length
  })

  function matches<T extends Partial<FilterState>>(item: T & Record<string, unknown>): boolean {
    const f = filters.value
    if (f.gender && item.gender !== f.gender) return false
    if (f.nationality && item.nationality !== f.nationality) return false
    if (f.status && item.status !== f.status) return false
    if (f.role && item.role !== f.role) return false
    return true
  }

  return { filters, setFilter, reset, hasActiveFilters, activeCount, matches }
}
