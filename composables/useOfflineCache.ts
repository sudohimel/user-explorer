// Offline-first cache using localStorage

const CACHE_PREFIX = 'ux_cache_'
const OFFLINE_TTL = 60 * 60 * 1000 // 1 hour

interface CacheEntry<T> {
  data: T
  timestamp: number
}

export function useOfflineCache() {
  const isOnline = ref(true)

  if (process.client) {
    isOnline.value = navigator.onLine
    window.addEventListener('online',  () => { isOnline.value = true })
    window.addEventListener('offline', () => { isOnline.value = false })
  }

  function save<T>(key: string, data: T) {
    if (!process.client) return
    try {
      const entry: CacheEntry<T> = { data, timestamp: Date.now() }
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry))
    } catch {}
  }

  function load<T>(key: string): T | null {
    if (!process.client) return null
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key)
      if (!raw) return null
      const entry = JSON.parse(raw) as CacheEntry<T>
      if (Date.now() - entry.timestamp > OFFLINE_TTL) {
        localStorage.removeItem(CACHE_PREFIX + key)
        return null
      }
      return entry.data
    } catch {
      return null
    }
  }

  function clear(key?: string) {
    if (!process.client) return
    if (key) {
      localStorage.removeItem(CACHE_PREFIX + key)
      return
    }
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k?.startsWith(CACHE_PREFIX)) localStorage.removeItem(k)
    }
  }

  return { isOnline, save, load, clear }
}
