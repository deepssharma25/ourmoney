import { useState } from 'react'
import { useDB, updateSettings } from '../lib/db'
import { clearPin } from '../lib/pin'
import { PageHeader, Card, Field, TextInput, Button } from '../components/ui'

export default function Settings() {
  const db = useDB()
  const [nameA, setNameA] = useState(db.settings.names.A)
  const [nameB, setNameB] = useState(db.settings.names.B)
  const [savedMsg, setSavedMsg] = useState('')

  function saveNames() {
    updateSettings({ names: { A: nameA.trim() || 'Partner A', B: nameB.trim() || 'Partner B' } })
    setSavedMsg('Saved')
    setTimeout(() => setSavedMsg(''), 1500)
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ourmoney-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function resetPin() {
    if (confirm('Reset the household PIN? You’ll set a new one next time the app locks.')) {
      clearPin()
      alert('PIN cleared. It will ask you to set a new one on next unlock.')
    }
  }

  function resetData() {
    if (confirm('Delete ALL local data — accounts, transactions, budgets, goals? This cannot be undone.')) {
      localStorage.removeItem('ourmoney_db_v1')
      location.reload()
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <PageHeader title="Settings" subtitle="Your household, your control." />

      <div className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4 p-5">
          <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Partner names</p>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Partner A"><TextInput value={nameA} onChange={(e) => setNameA(e.target.value)} /></Field>
            <Field label="Partner B"><TextInput value={nameB} onChange={(e) => setNameB(e.target.value)} /></Field>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1"><Button onClick={saveNames}>Save names</Button></div>
            {savedMsg && <span className="text-sm" style={{ color: 'var(--accent-b)' }}>{savedMsg}</span>}
          </div>
        </Card>

        <Card className="flex flex-col gap-3 p-5">
          <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Security</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            The household PIN is stored only on this device, as a one-way hash.
          </p>
          <Button variant="ghost" onClick={resetPin}>Reset household PIN</Button>
        </Card>

        <Card className="flex flex-col gap-3 p-5">
          <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Your data</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Everything lives locally in your browser. Export a backup any time, or start fresh.
          </p>
          <Button variant="ghost" onClick={exportData}>Export backup (JSON)</Button>
          <button onClick={resetData} className="text-xs mt-1" style={{ color: 'var(--accent-joint)' }}>
            Reset all data
          </button>
        </Card>

        <p className="text-xs text-center px-4" style={{ color: 'var(--text-muted)' }}>
          Categories are editable per-transaction today; a full category & rules editor, plus
          the weekly AI recap and reminders, arrive once the backend is connected.
        </p>
      </div>
    </div>
  )
}
