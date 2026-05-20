export default defineNuxtConfig({
  compatibilityDate: '2025-05-20',
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/color-mode',
  ],

  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'light',
  },

  tailwindcss: {
    exposeConfig: false,
    viewer: false,
  },

  runtimeConfig: {
    newsApiKey: process.env.NEWSAPI_KEY ?? '',
  },

  nitro: {
    externals: {
      inline: ['fast-xml-parser'],
    },
  },

  app: {
    head: {
      title: 'FiNews – Financial News',
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
        },
      ],
    },
  },
})
