/**
 * Configuración de Vite para el proyecto.
 *
 * Scripts npm (ver package.json):
 * - `npm run dev` — servidor de desarrollo con recarga al guardar.
 * - `npm run build` — comprueba TypeScript (`tsc`) y genera la carpeta `dist`.
 * - `npm run preview` — sirve localmente el build de producción.
 */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // React (JSX/TSX) y Tailwind CSS v4 vía plugin oficial
  plugins: [react(), tailwindcss()],
})