import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type ChatSettings = {
  topK: number
  temperature: number
  max_tokens: number
}

type SettingsContextValue = {
  settings: ChatSettings
  setSettings: (next: ChatSettings) => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

const DEFAULT_SETTINGS: ChatSettings = {
  topK: 5,
  temperature: 0.7,
  max_tokens: 1024,
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettingsState] = useState<ChatSettings>(DEFAULT_SETTINGS)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('rag_settings')
      if (raw) {
        const parsed = JSON.parse(raw)
        setSettingsState({ ...DEFAULT_SETTINGS, ...parsed })
      }
    } catch {}
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('rag_settings', JSON.stringify(settings))
    } catch {}
  }, [settings])

  const setSettings = (next: ChatSettings) => setSettingsState(next)

  const value = useMemo<SettingsContextValue>(() => ({ settings, setSettings, isOpen, setIsOpen }), [settings, isOpen])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}


