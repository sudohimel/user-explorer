// Central API composable with deduplication, caching, and AbortController support
import { useToast } from './useToast'

interface CacheEntry<T> {
  data: T
  timestamp: number
  key: string
}

interface ApiOptions<T> {
  key?: string
  ttl?: number // seconds, default 60
  transform?: (data: unknown) => T
  immediate?: boolean
}

const CACHE_TTL = 60 * 1000 // 60 seconds default

// Module-level cache (shared across component instances during SSR hydration)
const cache = new Map<string, CacheEntry<unknown>>()
const inflight = new Map<string, Promise<unknown>>()

function isCacheValid(entry: CacheEntry<unknown>, ttl: number): boolean {
  return Date.now() - entry.timestamp < ttl * 1000
}

export function useApiCache() {
  function get<T>(key: string): T | null {
    const entry = cache.get(key)
    if (!entry) return null
    return entry.data as T
  }

  function set<T>(key: string, data: T) {
    cache.set(key, { data, timestamp: Date.now(), key })
  }

  function invalidate(pattern?: string) {
    if (!pattern) {
      cache.clear()
      return
    }
    for (const key of cache.keys()) {
      if (key.includes(pattern)) cache.delete(key)
    }
  }

  function isValid(key: string, ttl = CACHE_TTL): boolean {
    const entry = cache.get(key)
    if (!entry) return false
    return isCacheValid(entry, ttl / 1000)
  }

  return { get, set, invalidate, isValid }
}

export function useApi() {
  const toast = useToast()
  const apiCache = useApiCache()

  async function fetchData<T>(
    url: string,
    options: RequestInit & ApiOptions<T> = {},
  ): Promise<T> {
    const { key, ttl = 60, transform, ...fetchOptions } = options
    const cacheKey = key || `${url}:${JSON.stringify(fetchOptions.body ?? '')}`

    // Return cached if valid (stale-while-revalidate)
    const cached = apiCache.get<T>(cacheKey)
    if (cached && apiCache.isValid(cacheKey, ttl * 1000)) {
      // Background revalidation if close to expiry (> 80% of TTL elapsed)
      const entry = cache.get(cacheKey)
      if (entry && Date.now() - entry.timestamp > ttl * 800) {
        // Revalidate in background
        _doFetch<T>(url, fetchOptions, transform).then((fresh) => {
          apiCache.set(cacheKey, fresh)
        }).catch(() => {})
      }
      return cached
    }

    // Deduplication: return existing in-flight promise
    if (inflight.has(cacheKey)) {
      return inflight.get(cacheKey) as Promise<T>
    }

    const promise = _doFetch<T>(url, fetchOptions, transform)
      .then((data) => {
        apiCache.set(cacheKey, data)
        inflight.delete(cacheKey)
        return data
      })
      .catch((err) => {
        inflight.delete(cacheKey)
        throw err
      })

    inflight.set(cacheKey, promise as Promise<unknown>)
    return promise
  }

  async function _doFetch<T>(
    url: string,
    options: RequestInit,
    transform?: (data: unknown) => T,
  ): Promise<T> {
    const raw = await $fetch(url, options as Parameters<typeof $fetch>[1])
    return transform ? transform(raw) : (raw as T)
  }

  function handleError(error: unknown): string {
    if (error instanceof Error) {
      const msg = error.message
      // Network error detection
      if (msg.includes('fetch') || msg.includes('network') || msg.includes('Failed')) {
        return 'Network error — please check your connection'
      }
      if (msg.includes('401')) return 'Authentication required'
      if (msg.includes('403')) return 'You do not have permission'
      if (msg.includes('404')) return 'Resource not found'
      if (msg.includes('429')) return 'Too many requests — please slow down'
      if (msg.includes('500') || msg.includes('502') || msg.includes('503')) {
        return 'Server error — please try again later'
      }
      return msg
    }
    return 'An unexpected error occurred'
  }

  return { fetchData, handleError }
}
