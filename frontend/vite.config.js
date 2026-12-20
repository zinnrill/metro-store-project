import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' membuat hasil build bisa ditaruh di folder mana pun (domain utama maupun sub-folder)
// tanpa mengubah apa-apa. Halaman memakai hash (#/...), jadi hosting tidak butuh aturan rewrite.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
