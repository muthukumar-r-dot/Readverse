import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { BooksProvider } from './context/BooksContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BooksProvider>
      <App />
    </BooksProvider>
  </React.StrictMode>,
)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline caching is a nice-to-have; ignore failures (e.g. in dev over http).
    })
  })
}
