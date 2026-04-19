// State history composable — Undo/Redo with capped circular buffer

const MAX_HISTORY = 50

export interface HistoryState {
  q: string
  gender: string
  nationality: string
  status: string
  role: string
  sortCol: string
  sortDir: string
}

export function useStateHistory(getCurrent: () => HistoryState, apply: (s: HistoryState) => void) {
  const history = ref<HistoryState[]>([])
  const cursor = ref(-1)
  let skipNext = false

  function snapshot() {
    if (skipNext) {
      skipNext = false
      return
    }
    const state = getCurrent()
    // Truncate future history
    history.value = history.value.slice(0, cursor.value + 1)
    history.value.push(JSON.parse(JSON.stringify(state)))
    // Cap at MAX_HISTORY
    if (history.value.length > MAX_HISTORY) {
      history.value.shift()
    }
    cursor.value = history.value.length - 1
  }

  function undo() {
    if (!canUndo.value) return
    cursor.value--
    skipNext = true
    apply(JSON.parse(JSON.stringify(history.value[cursor.value])))
  }

  function redo() {
    if (!canRedo.value) return
    cursor.value++
    skipNext = true
    apply(JSON.parse(JSON.stringify(history.value[cursor.value])))
  }

  const canUndo = computed(() => cursor.value > 0)
  const canRedo = computed(() => cursor.value < history.value.length - 1)
  const historySize = computed(() => history.value.length)

  // Setup keyboard shortcuts (client-side only)
  if (process.client) {
    useEventListener(document, 'keydown', (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().includes('MAC')
      const ctrl = isMac ? e.metaKey : e.ctrlKey
      if (!ctrl) return
      if (e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo() }
      if (e.key === 'z' && e.shiftKey)  { e.preventDefault(); redo() }
      if (e.key === 'y')                { e.preventDefault(); redo() }
    })
  }

  return { snapshot, undo, redo, canUndo, canRedo, historySize }
}

// Simple event listener helper for SSR safety
function useEventListener(target: EventTarget, event: string, handler: EventListenerOrEventListenerObject) {
  if (getCurrentInstance()) {
    onMounted(() => target.addEventListener(event, handler))
    onUnmounted(() => target.removeEventListener(event, handler))
  } else {
    target.addEventListener(event, handler)
  }
}
