
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build`         -> dossier dist/ classique (Netlify, Vercel…)
// `npm run build:single`  -> un seul fichier dist/index.html autonome
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    ...(mode === 'single' ? [viteSingleFile()] : []),
  ],

  server: {
    host: '0.0.0.0',
    allowedHosts: [
      'alkaline-self-humorist.ngrok-free.dev',
    ],
  },
}))
