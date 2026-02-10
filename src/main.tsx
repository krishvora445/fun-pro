import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Note: StrictMode removed - it can cause issues with Three.js/R3F
// due to double-mounting in React 19
createRoot(document.getElementById('root')!).render(<App />)
