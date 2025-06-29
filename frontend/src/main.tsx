import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import Chat from './components/Chat'
import Sources from './components/Sources'
import Uploader from './components/Uploader'
import Documents from './components/Documents'
import Settings from './components/Settings'
import { SettingsProvider, useSettings } from './store/SettingsContext'

function AppShell() {
  const { setIsOpen } = useSettings()
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b px-4 py-2 sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="font-semibold">RAG Bot</h1>
          <div className="flex items-center gap-2">
            <button onClick={() => setIsOpen(true)} className="text-sm text-gray-500">Settings</button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-4xl mx-auto p-4 grid gap-4 md:grid-cols-[1fr_320px]">
          <section className="border rounded-lg p-3">
            <Uploader />
            <div className="h-3" />
            <Chat />
          </section>
          <aside className="border rounded-lg p-3">
            <div className="space-y-4">
              <Documents />
              <Sources />
            </div>
          </aside>
        </div>
      </main>
      <Settings />
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SettingsProvider>
      <AppShell />
    </SettingsProvider>
  </React.StrictMode>,
)


