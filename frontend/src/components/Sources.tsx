import { useEffect, useState } from 'react'

type Source = { pageContent: string; metadata: Record<string, any> }

export default function Sources() {
  const [sources, setSources] = useState<Source[]>([])

  useEffect(() => {
    function onSources(e: Event) {
      const detail = (e as CustomEvent<Source[]>).detail
      if (Array.isArray(detail)) setSources(detail)
    }
    window.addEventListener('rag:sources', onSources as EventListener)
    return () => window.removeEventListener('rag:sources', onSources as EventListener)
  }, [])

  if (!sources.length) {
    return <div className="text-sm text-gray-500">No sources yet</div>
  }

  return (
    <div className="space-y-3">
      {sources.map((s: Source, i: number) => (
        <div key={i} className="rounded-md border p-2">
          <div className="text-xs text-gray-500 mb-1">Source {i + 1}</div>
          <pre className="whitespace-pre-wrap text-xs">
            {s.pageContent}
          </pre>
        </div>
      ))}
    </div>
  )
}




