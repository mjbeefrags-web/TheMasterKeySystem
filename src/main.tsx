import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/libre-franklin/index.css'
import '@fontsource/sorts-mill-goudy/latin-400.css'
import '@fontsource/sorts-mill-goudy/latin-400-italic.css'
import './styles.css'
import './worlds.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
