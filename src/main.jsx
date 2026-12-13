import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

// Entry point: find the empty <div id="root"> in index.html and let React
// draw the app inside it. StrictMode only runs extra checks in development
// to catch mistakes early; it does nothing in the live build.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
