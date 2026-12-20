import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadRuntimeConfig } from './config'

// Alamat server dibaca dulu dari public/config.json, baru aplikasi ditampilkan.
loadRuntimeConfig().finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
