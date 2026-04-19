import { defineStore } from 'pinia'
import type { AuthUser } from '~/services/authService'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as AuthUser | null,
    loading: false,
    initialized: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
    isExpired: (state) => {
      if (!state.user?.exp) return false
      return Date.now() / 1000 > state.user.exp
    },
  },

  actions: {
    setUser(user: AuthUser | null) {
      this.user = user
    },

    async initialize() {
      if (this.initialized) return
      this.initialized = true
      await this.refreshUser()
    },

    async refreshUser() {
      try {
        const headers = process.server ? useRequestHeaders(['cookie']) : undefined
        const data = await $fetch<AuthUser>('/api/me', { headers })
        this.user = data
      } catch {
        this.user = null
      }
    },

    async logout() {
      try {
        await $fetch('/api/auth/logout', { method: 'POST' })
      } catch {}
      this.user = null
      // Notify other tabs
      if (process.client) {
        try {
          const bc = new BroadcastChannel('user-explorer')
          bc.postMessage({ type: 'LOGOUT' })
          bc.close()
        } catch {}
      }
    },

    startExpiryWatch() {
      if (!process.client) return
      const checkExpiry = () => {
        if (this.isExpired) {
          this.logout()
        }
      }
      // Check every minute
      const interval = setInterval(checkExpiry, 60_000)
      checkExpiry()
      return interval
    },
  },
})
