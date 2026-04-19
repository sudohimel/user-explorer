// Two-way URL state synchronization composable
// Prevents infinite update loops with a guard flag
// Debounces URL writes to avoid excessive history pushes

import type { FilterState } from './useFilters'

export interface UrlState {
  q: string
  gender: string
  nationality: string
  status: string
  role: string
  sortCol: string
  sortDir: string
  page: number
}

export function useUrlState() {
  const route = useRoute()
  const router = useRouter()
  let syncingFromUrl = false
  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  function readFromUrl(): UrlState {
    const q = route.query
    return {
      q: (q.q as string) || '',
      gender: (q.gender as string) || '',
      nationality: (q.nationality as string) || '',
      status: (q.status as string) || '',
      role: (q.role as string) || '',
      sortCol: (q.sortCol as string) || '',
      sortDir: (q.sortDir as string) || 'asc',
      page: Number(q.page) || 1,
    }
  }

  function writeToUrl(state: Partial<UrlState>, debounce = true) {
    const doWrite = () => {
      syncingFromUrl = true
      const query: Record<string, string | undefined> = {}

      // Only add non-empty/non-default values (clean URLs)
      if (state.q) query.q = state.q
      if (state.gender) query.gender = state.gender
      if (state.nationality) query.nationality = state.nationality
      if (state.status) query.status = state.status
      if (state.role) query.role = state.role
      if (state.sortCol) query.sortCol = state.sortCol
      if (state.sortDir && state.sortDir !== 'asc') query.sortDir = state.sortDir
      if (state.page && state.page > 1) query.page = String(state.page)

      router.replace({ query }).then(() => {
        setTimeout(() => { syncingFromUrl = false }, 50)
      })
    }

    if (!debounce) {
      doWrite()
      return
    }

    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(doWrite, 300)
  }

  function isSyncingFromUrl() {
    return syncingFromUrl
  }

  onUnmounted(() => {
    if (debounceTimer) clearTimeout(debounceTimer)
  })

  return { readFromUrl, writeToUrl, isSyncingFromUrl }
}
