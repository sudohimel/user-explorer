import type { LoginForm, SignupForm } from '~/schemas/user.schema'

export interface AuthUser {
  id: string
  name: string
  email: string
  exp?: number
}

export const authService = {
  async login(data: LoginForm): Promise<AuthUser> {
    const resp = await $fetch<{ success: boolean; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: data,
    })
    return resp.user
  },

  async signup(data: SignupForm): Promise<AuthUser> {
    const resp = await $fetch<{ success: boolean; user: AuthUser }>('/api/auth/signup', {
      method: 'POST',
      body: data,
    })
    return resp.user
  },

  async logout(): Promise<void> {
    await $fetch('/api/auth/logout', { method: 'POST' })
  },

  async getMe(): Promise<AuthUser> {
    return $fetch<AuthUser>('/api/me')
  },
}
