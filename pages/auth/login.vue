<template>
  <div class="auth-card">
    <div class="auth-logo">
      <div class="logo-mark">UX</div>
      <div class="font-bold text-lg tracking-wide">User Explorer</div>
    </div>
    
    <h1 class="auth-title">Welcome back</h1>
    <p class="auth-subtitle">Please enter your details to sign in.</p>
    
    <div v-if="errorMsg" class="mb-6 p-4 rounded-md bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.2)] text-danger text-sm">
      {{ errorMsg }}
    </div>

    <form @submit.prevent="handleSubmit" class="auth-form">
      <div class="input-group">
        <label for="email" class="input-label">Email <span class="required">*</span></label>
        <input 
          id="email" 
          v-model="form.email" 
          type="email" 
          class="input" 
          :class="{ 'input-error': errors.email }"
          placeholder="Enter your email" 
          autocomplete="email"
          :disabled="loading"
        />
        <div v-if="errors.email" class="field-error">{{ errors.email[0] }}</div>
      </div>
      
      <div class="input-group">
        <label for="password" class="input-label">Password <span class="required">*</span></label>
        <input 
          id="password" 
          v-model="form.password" 
          type="password" 
          class="input"
          :class="{ 'input-error': errors.password }"
          placeholder="••••••••" 
          autocomplete="current-password"
          :disabled="loading"
        />
        <div v-if="errors.password" class="field-error">{{ errors.password[0] }}</div>
      </div>
      
      <button type="submit" class="btn btn-primary w-full mt-2" :class="{ 'btn-loading': loading }" :disabled="loading">
        <span class="btn-text">Sign In</span>
      </button>
    </form>
    
    <div class="auth-divider">or</div>
    
    <div class="auth-link">
      Don't have an account? 
      <NuxtLink to="/auth/signup" class="text-accent hover:underline font-medium">Sign up</NuxtLink>
    </div>
    
    <div class="mt-8 pt-4 border-t border-[var(--color-border)] text-xs text-muted text-center">
      Demo Account: demo@explorer.dev / Demo1234
    </div>
  </div>
</template>

<script setup lang="ts">
import { LoginSchema } from '~/schemas/user.schema'
import { authService } from '~/services/authService'
import { useAuthStore } from '~/stores/auth'
import { useToast } from '~/composables/useToast'

definePageMeta({
  layout: 'auth',
  middleware: ['guest']
})

const authStore = useAuthStore()
const toast = useToast()
const route = useRoute()

const form = reactive({ email: '', password: '' })
const errors = ref<Record<string, string[]>>({})
const errorMsg = ref('')
const loading = ref(false)

onMounted(() => {
  if (route.query.reason === 'expired') {
    toast.warning('Your session has expired. Please log in again.')
  }
})

async function handleSubmit() {
  errors.value = {}
  errorMsg.value = ''
  
  // Zod Client-side Validation
  const result = LoginSchema.safeParse(form)
  if (!result.success) {
    errors.value = result.error.flatten().fieldErrors
    return
  }
  
  loading.value = true
  try {
    const user = await authService.login(form)
    authStore.setUser(user)
    toast.success(`Welcome back, ${user.name}!`)
    
    // Redirect to intended page or default
    const redirect = route.query.redirect as string
    if (redirect) {
      await navigateTo(redirect)
    } else {
      await navigateTo('/users')
    }
  } catch (err: any) {
    errorMsg.value = err.data?.message || err.message || 'Login failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
