import React, { useState } from 'react'
import { uploadFiles } from '../lib/api'

export default function Uploader() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.currentTarget.files
    const files: File[] = fileList ? Array.from(fileList) : []
    if (files.length === 0) return
    setBusy(true)
    setMessage(null)
    try {
      const res = await uploadFiles(files)
      setMessage(`Uploaded ${res.added} docs, added ${res.chunksAdded} chunks`)
      window.dispatchEvent(new CustomEvent('rag:docs-updated', { detail: res.docs }))
    } catch (err: any) {
      setMessage(err?.message || 'Upload failed')
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        accept=".pdf,.docx,.txt"
        multiple
        onChange={onChange}
      />
      {busy && <span className="text-sm text-gray-500">Uploading…</span>}
      {message && <span className="text-sm">{message}</span>}
    </div>
  )
}




