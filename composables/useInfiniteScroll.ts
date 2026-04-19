// Infinite scroll with IntersectionObserver

export function useInfiniteScroll(
  sentinel: Ref<Element | null>,
  callback: () => void,
  options: { threshold?: number; rootMargin?: string; enabled?: Ref<boolean> } = {},
) {
  const { threshold = 0.1, rootMargin = '200px', enabled } = options
  let observer: IntersectionObserver | null = null

  function setup() {
    if (!process.client) return
    if (observer) observer.disconnect()

    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          if (enabled === undefined || enabled.value) {
            callback()
          }
        }
      },
      { threshold, rootMargin },
    )

    if (sentinel.value) {
      observer.observe(sentinel.value)
    }
  }

  watch(sentinel, (el) => {
    if (el && observer) {
      observer.observe(el)
    }
  })

  onMounted(setup)

  onUnmounted(() => {
    observer?.disconnect()
    observer = null
  })

  return { setup }
}
