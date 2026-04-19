// Debounced search composable with AbortController support

export function useSearch(initialValue = '', delay = 300) {
  const rawQuery = ref(initialValue)
  const debouncedQuery = ref(initialValue)
  let timeout: ReturnType<typeof setTimeout> | null = null
  let abortController: AbortController | null = null

  function getSignal(): AbortSignal {
    // Cancel any in-flight request
    if (abortController) {
      abortController.abort()
    }
    abortController = new AbortController()
    return abortController.signal
  }

  watch(rawQuery, (val) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => {
      debouncedQuery.value = val
    }, delay)
  })

  function reset() {
    rawQuery.value = ''
    debouncedQuery.value = ''
    if (timeout) clearTimeout(timeout)
    if (abortController) abortController.abort()
    abortController = null
  }

  onUnmounted(() => {
    if (timeout) clearTimeout(timeout)
    if (abortController) abortController.abort()
  })

  return {
    rawQuery,
    debouncedQuery,
    getSignal,
    reset,
  }
}
