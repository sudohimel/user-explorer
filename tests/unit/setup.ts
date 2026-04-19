import { vi } from 'vitest'

// Mock BroadcastChannel for Unit tests
class MockBroadcastChannel {
  name: string
  constructor(name: string) {
    this.name = name
  }
  postMessage = vi.fn()
  close = vi.fn()
  addEventListener = vi.fn()
  removeEventListener = vi.fn()
  dispatchEvent = vi.fn()
}

vi.stubGlobal('BroadcastChannel', MockBroadcastChannel)

// Mock localStorage
export const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString()
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
    get length() { return Object.keys(store).length },
    key: (i: number) => Object.keys(store)[i] || null,
  }
})()

vi.stubGlobal('localStorage', localStorageMock)
