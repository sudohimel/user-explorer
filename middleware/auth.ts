// Protect all routes — redirect unauthenticated users to login
export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()

  // Initialize auth state if not done
  if (!authStore.initialized) {
    const headers = import.meta.server ? useRequestHeaders(['cookie']) as Record<string, string> : undefined
    await authStore.initialize(headers)
  }

  if (!authStore.isAuthenticated) {
    // Preserve the intended destination for post-login redirect
    return navigateTo({
      path: '/auth/login',
      query: { redirect: to.fullPath !== '/auth/login' ? to.fullPath : undefined },
    })
  }

  // Check token expiry
  if (authStore.isExpired) {
    await authStore.logout()
    return navigateTo({
      path: '/auth/login',
      query: { redirect: to.fullPath, reason: 'expired' },
    })
  }
})
