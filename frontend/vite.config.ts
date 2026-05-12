import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from "path"
import { VitePWA } from 'vite-plugin-pwa'
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(), 
    tailwindcss(),
    VitePWA({
          registerType: 'autoUpdate',

          includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icons/*.png'],

          manifest: {
            name: 'ChatTalk',
            short_name: 'CT',
            description: 'A Real-Time Messaging App',
            theme_color: '#ffffff',
            background_color: '#ffffff',
            display: 'standalone',
            start_url: '/',
            icons: [
            {
              "src": "/icons/web-app-manifest-192x192.png",
              "sizes": "192x192",
              "type": "image/png",
              "purpose": "maskable"
            },
            {
              "src": "/icons/web-app-manifest-512x512.png",
              "sizes": "512x512",
              "type": "image/png",
              "purpose": "maskable"
            }
            ]
          },

          workbox: {
            // precache all static assets
            globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],

            runtimeCaching: [
              {
                // your API calls
                urlPattern: /^https?.*\/api\//,
                handler: 'NetworkFirst',
                options: {
                  cacheName: 'api-cache',
                  networkTimeoutSeconds: 5,
                  expiration: {
                    maxEntries: 100,
                    maxAgeSeconds: 60 * 60 * 24 * 7  // 7 days
                  },
                  cacheableResponse: {
                    statuses: [0, 200]
                  }
                }
              }
            ]
          },

          // enable in dev so you can test without building
          devOptions: {
            enabled: true
          }
        })
  
  
  
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})