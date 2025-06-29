export type UploadResponse = {
  added: number
  docs: { id: string; name: string; numChunks: number; size: number; status: string }[]
  chunksAdded: number
  totalVectors: number
  totalDocs: number
}

export type ChatParams = {
  topK?: number
  temperature?: number
  max_tokens?: number
}

export type ChatResponse = {
  answer: string
  sources: { pageContent: string; metadata: Record<string, any> }[]
}

const API_BASE = import.meta.env.VITE_API_BASE || ''

export async function uploadFiles(files: File[]): Promise<UploadResponse> {
  const formData = new FormData()
  files.forEach(f => formData.append('files', f))

  const res = await fetch(`${API_BASE}/api/upload`, {
    method: 'POST',
    body: formData,
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function chat(message: string, params?: ChatParams): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, params }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export type DocumentItem = { id: string; name: string; numChunks: number; size: number; status: string }

export async function listDocuments(): Promise<{ documents: DocumentItem[] }> {
  const res = await fetch(`${API_BASE}/api/documents`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}




