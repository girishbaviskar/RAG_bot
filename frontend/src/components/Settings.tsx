import { useSettings } from '../store/SettingsContext'

export default function Settings() {
  const { settings, setSettings, isOpen, setIsOpen } = useSettings()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4">
      <div className="absolute inset-0 bg-black/30" onClick={() => setIsOpen(false)} />
      <div className="relative w-full max-w-md rounded-lg border bg-white dark:bg-gray-900 p-4 shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Settings</h2>
          <button onClick={() => setIsOpen(false)} className="text-sm text-gray-500">Close</button>
        </div>

        <div className="space-y-3">
          <label className="block text-sm">
            <span className="text-gray-600 dark:text-gray-300">Top K</span>
            <input
              type="number"
              min={1}
              max={50}
              value={settings.topK}
              onChange={e => setSettings({ ...settings, topK: Number(e.target.value) })}
              className="mt-1 w-full rounded-md border px-3 py-2 bg-white dark:bg-gray-900"
            />
          </label>

          <label className="block text-sm">
            <span className="text-gray-600 dark:text-gray-300">Temperature</span>
            <input
              type="number"
              step={0.1}
              min={0}
              max={2}
              value={settings.temperature}
              onChange={e => setSettings({ ...settings, temperature: Number(e.target.value) })}
              className="mt-1 w-full rounded-md border px-3 py-2 bg-white dark:bg-gray-900"
            />
          </label>

          <label className="block text-sm">
            <span className="text-gray-600 dark:text-gray-300">Max tokens</span>
            <input
              type="number"
              min={128}
              max={4096}
              value={settings.max_tokens}
              onChange={e => setSettings({ ...settings, max_tokens: Number(e.target.value) })}
              className="mt-1 w-full rounded-md border px-3 py-2 bg-white dark:bg-gray-900"
            />
          </label>
        </div>
      </div>
    </div>
  )
}


