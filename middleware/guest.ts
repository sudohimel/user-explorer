// Redirect logged-in users away from guest pages (login/signup)
export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore()

  if (!authStore.initialized) {
    const headers = import.meta.server ? useRequestHeaders(['cookie']) as Record<string, string> : undefined
    await authStore.initialize(headers)
  }

  if (authStore.isAuthenticated && !authStore.isExpired) {
    return navigateTo('/users')
  }
})
