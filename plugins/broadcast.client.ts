// BroadcastChannel multi-tab sync plugin (client-side only)
export default defineNuxtPlugin(() => {
  if (!process.client) return

  let bc: BroadcastChannel | null = null

  try {
    bc = new BroadcastChannel('user-explorer')
    const authStore = useAuthStore()

    bc.onmessage = (event) => {
      const { type } = event.data as { type: string; payload?: unknown }

      switch (type) {
        case 'LOGOUT':
          // Another tab logged out — sync this tab
          if (authStore.isAuthenticated) {
            authStore.setUser(null)
            navigateTo('/auth/login')
          }
          break

        case 'FILTER_CHANGED':
          // Another tab changed filters — optionally sync
          // (passive sync — no action needed here for now)
          break
      }
    }
  } catch (e) {
    console.warn('[BroadcastChannel] Not supported:', e)
  }

  // Clean up on app unmount
  return {
    provide: {
      broadcast: {
        send(type: string, payload?: unknown) {
          try { bc?.postMessage({ type, payload }) } catch {}
        },
      },
    },
  }
})
