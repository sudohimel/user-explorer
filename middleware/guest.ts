// Redirect logged-in users away from guest pages (login/signup)
export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore()

  if (!authStore.initialized) {
    await authStore.initialize()
  }

  if (authStore.isAuthenticated && !authStore.isExpired) {
    return navigateTo('/users')
  }
})
