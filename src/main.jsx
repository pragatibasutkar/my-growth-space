import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

// The single-file version is opened straight from disk (file://), where normal
// page addresses like /mood don't exist, so it keeps the page after a # instead.
const Router = import.meta.env.MODE === 'single' ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>,
)
