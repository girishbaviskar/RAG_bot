import React, { useState } from 'react'
import { chat } from '../lib/api'
import { useSettings } from '../store/SettingsContext'

type Message = { role: 'user' | 'assistant'; content: string }

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { settings } = useSettings()

  async function onSend(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text || loading) return
    setMessages((prev: Message[]) => [...prev, { role: 'user', content: text }])
    setInput('')
    setLoading(true)
    try {
      const res = await chat(text, settings)
      setMessages((prev: Message[]) => [...prev, { role: 'assistant', content: res.answer }])
      // TODO: surface sources in side panel
      window.dispatchEvent(new CustomEvent('rag:sources', { detail: res.sources }))
    } catch (err: any) {
      setMessages((prev: Message[]) => [...prev, { role: 'assistant', content: err?.message || 'Error' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[70vh]">
      <div className="flex-1 overflow-y-auto space-y-3 p-2">
        {messages.map((m: Message, i: number) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : ''}>
            <div className={
              'inline-block rounded-lg px-3 py-2 text-sm ' +
              (m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800')
            }>{m.content}</div>
          </div>
        ))}
        {loading && <div className="text-sm text-gray-500">Assistant is typing…</div>}
      </div>
      <form onSubmit={onSend} className="mt-2 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about your documents…"
          className="flex-1 rounded-md border px-3 py-2 text-sm bg-white dark:bg-gray-900"
        />
        <button disabled={loading} className="rounded-md bg-black text-white px-3 py-2 text-sm disabled:opacity-50">
          Send
        </button>
      </form>
    </div>
  )
}




