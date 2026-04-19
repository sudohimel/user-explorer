<template>
  <div class="auth-card">
    <div class="auth-logo">
      <div class="logo-mark">UX</div>
      <div class="font-bold text-lg tracking-wide">User Explorer</div>
    </div>
    
    <h1 class="auth-title">Create an account</h1>
    <p class="auth-subtitle">Join us to explore global user data.</p>
    
    <div v-if="errorMsg" class="mb-6 p-4 rounded-md bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.2)] text-danger text-sm">
      {{ errorMsg }}
    </div>

    <form @submit.prevent="handleSubmit" class="auth-form">
      <div class="input-group">
        <label for="name" class="input-label">Full Name <span class="required">*</span></label>
        <input 
          id="name" 
          v-model="form.name" 
          type="text" 
          class="input" 
          :class="{ 'input-error': errors.name }"
          placeholder="e.g. Jane Doe" 
          autocomplete="name"
          :disabled="loading"
        />
        <div v-if="errors.name" class="field-error">{{ errors.name[0] }}</div>
      </div>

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
          placeholder="Min. 8 chars, 1 uppercase, 1 number" 
          autocomplete="new-password"
          :disabled="loading"
        />
        <div v-if="errors.password" class="field-error">{{ errors.password[0] }}</div>
      </div>

      <div class="input-group">
        <label for="confirmPassword" class="input-label">Confirm Password <span class="required">*</span></label>
        <input 
          id="confirmPassword" 
          v-model="form.confirmPassword" 
          type="password" 
          class="input"
          :class="{ 'input-error': errors.confirmPassword }"
          placeholder="Repeat your password" 
          autocomplete="new-password"
          :disabled="loading"
        />
        <div v-if="errors.confirmPassword" class="field-error">{{ errors.confirmPassword[0] }}</div>
      </div>
      
      <button type="submit" class="btn btn-primary w-full mt-2" :class="{ 'btn-loading': loading }" :disabled="loading">
        <span class="btn-text">Create Account</span>
      </button>
    </form>
    
    <div class="auth-divider">or</div>
    
    <div class="auth-link">
      Already have an account? 
      <NuxtLink to="/auth/login" class="text-accent hover:underline font-medium">Sign in</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SignupSchema } from '~/schemas/user.schema'
import { authService } from '~/services/authService'
import { useAuthStore } from '~/stores/auth'
import { useToast } from '~/composables/useToast'

definePageMeta({
  layout: 'auth',
  middleware: ['guest']
})

const authStore = useAuthStore()
const toast = useToast()

const form = reactive({ name: '', email: '', password: '', confirmPassword: '' })
const errors = ref<Record<string, string[]>>({})
const errorMsg = ref('')
const loading = ref(false)

async function handleSubmit() {
  errors.value = {}
  errorMsg.value = ''
  
  // Zod Client-side Validation
  const result = SignupSchema.safeParse(form)
  if (!result.success) {
    errors.value = result.error.flatten().fieldErrors
    return
  }
  
  loading.value = true
  try {
    const user = await authService.signup(form)
    authStore.setUser(user)
    toast.success(`Account created successfully! Welcome, ${user.name}.`)
    await navigateTo('/users')
  } catch (err: any) {
    // 409 Conflict handled here
    if (err.data?.statusCode === 409) {
      errorMsg.value = err.data.message
    } else {
      errorMsg.value = 'Failed to create account. Please try again.'
    }
  } finally {
    loading.value = false
  }
}
</script>
