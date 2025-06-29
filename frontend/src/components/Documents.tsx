import { useEffect, useState } from 'react'
import type { DocumentItem } from '../lib/api'
import { listDocuments } from '../lib/api'

export default function Documents() {
  const [docs, setDocs] = useState<DocumentItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const res = await listDocuments()
      setDocs(res.documents)
    } catch (e: any) {
      setError(e?.message || 'Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
    function onUpdated() {
      refresh()
    }
    window.addEventListener('rag:docs-updated', onUpdated)
    return () => window.removeEventListener('rag:docs-updated', onUpdated)
  }, [])

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Documents</h3>
        <button onClick={refresh} className="text-sm text-gray-500">Refresh</button>
      </div>
      {loading && <div className="text-sm text-gray-500">Loading…</div>}
      {error && <div className="text-sm text-red-600">{error}</div>}
      {!loading && !docs.length && <div className="text-sm text-gray-500">No documents</div>}
      <ul className="space-y-1">
        {docs.map((d) => (
          <li key={d.id} className="text-sm border rounded-md p-2 flex items-center justify-between">
            <span className="truncate">{d.name}</span>
            <span className="text-xs text-gray-500">{d.numChunks} chunks</span>
          </li>
        ))}
      </ul>
    </div>
  )
}


