export default {
  // Disable server-side rendering
  ssr: false,

  // Global page headers
  head: {
    title: 'File Upload',
    htmlAttrs: {
      lang: 'en'
    },
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { hid: 'description', name: 'description', content: 'File upload page with Nuxt 2.0 and Vuetify' }
    ]
  },

  // Global CSS
  css: [],

  // Plugins
  plugins: [],

  // Auto import components
  components: true,

  // Modules
  modules: [
    '@nuxtjs/vuetify'
  ],

  // Vuetify module configuration
  vuetify: {
    customVariables: ['~/assets/variables.scss'],
    theme: {
      dark: false,
      themes: {
        light: {
          primary: '#1976D2',
          secondary: '#424242',
          accent: '#82B1FF',
          error: '#FF5252',
          info: '#2196F3',
          success: '#4CAF50',
          warning: '#FB8C00'
        }
      }
    }
  },

  // Build configuration
  build: {
    extend(config, ctx) {}
  }
}

