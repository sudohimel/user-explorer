<template>
  <div class="app-layout">
    <LazyTeleport to="body">
      <div v-if="!isOnline" class="offline-banner sticky top-0 z-[999]">
        <span class="mr-2">⚠</span> You are currently offline. Viewing cached data.
      </div>
    </LazyTeleport>

    <!-- Sidebar -->
    <aside class="sidebar" :class="{ open: isSidebarOpen }">
      <div class="sidebar-logo">
        <div class="logo-mark">UX</div>
        <div class="font-bold text-lg tracking-wide">User Explorer</div>
      </div>
      
      <nav class="sidebar-nav">
        <NuxtLink to="/users" class="nav-item" active-class="active" @click="isSidebarOpen = false">
          <span>👥</span> Users
        </NuxtLink>
      </nav>
      
      <div class="p-4 border-t border-[var(--color-border)]">
        <div class="flex items-center gap-3 mb-4">
          <div class="avatar avatar-md">{{ authStore.user?.name?.charAt(0).toUpperCase() }}</div>
          <div class="overflow-hidden">
            <div class="font-medium text-sm truncate">{{ authStore.user?.name }}</div>
            <div class="text-xs text-muted truncate">{{ authStore.user?.email }}</div>
          </div>
        </div>
        <button class="btn btn-secondary w-full" @click="handleLogout">
          Log Out
        </button>
      </div>
    </aside>

    <!-- Mobile overlay -->
    <div 
      v-if="isSidebarOpen" 
      class="fixed inset-0 bg-black/50 z-[190] lg:hidden"
      @click="isSidebarOpen = false"
    ></div>

    <main class="main-content">
      <header class="page-header">
        <div class="flex items-center gap-4">
          <button class="btn btn-ghost btn-icon desktop-hide" @click="isSidebarOpen = true">
            ☰
          </button>
          <h1 class="text-xl font-bold">{{ route.meta.title || 'Dashboard' }}</h1>
        </div>
        
        <div class="flex items-center gap-3">
          <ClientOnly>
            <button class="btn btn-ghost btn-icon" @click="toggleTheme" title="Toggle Theme">
              {{ isDark ? '🌙' : '☀️' }}
            </button>
          </ClientOnly>
        </div>
      </header>
      
      <div class="page-content">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useOfflineCache } from '~/composables/useOfflineCache'
import { useToast } from '~/composables/useToast'

const authStore = useAuthStore()
const { isOnline } = useOfflineCache()
const toast = useToast()
const route = useRoute()

const isSidebarOpen = ref(false)
const isDark = ref(true)

function toggleTheme() {
  isDark.value = !isDark.value
  if (process.client) {
    document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
  }
}

async function handleLogout() {
  await authStore.logout()
  toast.success('Logged out successfully')
  navigateTo('/auth/login')
}
</script>

<style>
/* Simple light theme base for toggling */
[data-theme="light"] {
  --color-bg-primary: #f8fafc;
  --color-bg-secondary: #ffffff;
  --color-bg-tertiary: #f1f5f9;
  --color-bg-card: #ffffff;
  --color-bg-hover: #f1f5f9;
  --color-border: #e2e8f0;
  --color-border-strong: #cbd5e1;
  --color-text-primary: #0f172a;
  --color-text-secondary: #475569;
  --color-text-muted: #94a3b8;
}
</style>
