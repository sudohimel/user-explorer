// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  ssr: true,

  modules: [
    '@pinia/nuxt',
  ],

  pinia: {
    storesDirs: ['./stores/**'],
  },

  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || 'super-secret-jwt-key-change-in-production',
    public: {
      apiBase: process.env.API_BASE || 'https://randomuser.me/api',
    },
  },

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'User Explorer',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Production-grade user data exploration module built with Nuxt 3' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap' },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  nitro: {
    experimental: {
      wasm: false,
    },
  },

  imports: {
    dirs: ['composables/**', 'stores/**', 'services/**', 'schemas/**'],
  },

  vite: {
    optimizeDeps: {
      include: ['pinia', 'zod'],
    },
  },
})
