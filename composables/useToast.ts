// Toast notification composable

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
  duration?: number
  leaving?: boolean
}

const toasts = ref<Toast[]>([])

export function useToast() {
  function add(toast: Omit<Toast, 'id' | 'leaving'>) {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const duration = toast.duration ?? 4000

    toasts.value.push({ ...toast, id, leaving: false })

    if (duration > 0) {
      setTimeout(() => remove(id), duration)
    }
    return id
  }

  function remove(id: string) {
    const idx = toasts.value.findIndex((t) => t.id === id)
    if (idx === -1) return
    // Animate out
    toasts.value[idx].leaving = true
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id)
    }, 300)
  }

  function success(title: string, message?: string, duration?: number) {
    return add({ type: 'success', title, message, duration })
  }

  function error(title: string, message?: string, duration?: number) {
    return add({ type: 'error', title, message, duration: duration ?? 6000 })
  }

  function warning(title: string, message?: string, duration?: number) {
    return add({ type: 'warning', title, message, duration })
  }

  function info(title: string, message?: string, duration?: number) {
    return add({ type: 'info', title, message, duration })
  }

  function clear() {
    toasts.value = []
  }

  return {
    toasts: readonly(toasts),
    add,
    remove,
    success,
    error,
    warning,
    info,
    clear,
  }
}
