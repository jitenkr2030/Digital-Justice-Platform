import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#111111',
            color: '#E4E4E7',
            border: '1px solid #1D1D1D'
          },
          success: {
            iconTheme: {
              primary: '#22C55E',
              secondary: '#111111'
            }
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#111111'
            }
          }
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)