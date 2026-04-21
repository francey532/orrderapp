'use client'

import { useState, useEffect } from 'react'
import type { Resident } from '@/types'

interface ResidentFormProps {
  initial?: Partial<Resident>
  onSave: (data: Omit<Resident, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error?: string }>
  onCancel: () => void
  loading?: boolean
}

function deriveDisplayName(fullName: string): string {
  const parts = fullName.trim().split(' ')
  if (parts.length < 2) return fullName.trim()
  return `${parts[0]} ${parts[parts.length - 1][0]}`
}

export function ResidentForm({ initial, onSave, onCancel }: ResidentFormProps) {
  const [fullName, setFullName]         = useState(initial?.full_name     ?? '')
  const [displayName, setDisplayName]   = useState(initial?.display_name  ?? '')
  const [roomNumber, setRoomNumber]     = useState(initial?.room_number    ?? '')
  const [notes, setNotes]               = useState(initial?.notes          ?? '')
  const [supportNotes, setSupportNotes] = useState(initial?.support_notes ?? '')
  const [saving, setSaving]             = useState(false)
  const [error, setError]               = useState('')
  const [autoDisplay, setAutoDisplay]   = useState(!initial?.display_name)

  // Auto-fill display name
  useEffect(() => {
    if (autoDisplay) {
      setDisplayName(deriveDisplayName(fullName))
    }
  }, [fullName, autoDisplay])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!fullName.trim()) { setError('Full name is required.'); return }
    if (!displayName.trim()) { setError('Display name is required.'); return }
    if (!roomNumber.trim()) { setError('Room number is required.'); return }
    setSaving(true)
    setError('')
    const result = await onSave({
      full_name:     fullName.trim(),
      display_name:  displayName.trim(),
      room_number:   roomNumber.trim(),
      notes:         notes.trim() || null,
      support_notes: supportNotes.trim() || null,
      is_active:     initial?.is_active ?? true,
    })
    if (result.error) { setError(result.error); setSaving(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="form-group">
        <label className="label">Full name <span className="text-red-500">*</span></label>
        <input
          className="input"
          placeholder="Margaret Wilson"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          required
        />
        <p className="text-xs text-gray-500 mt-1">Used for internal records only — not shown publicly.</p>
      </div>

      <div className="form-group">
        <label className="label">
          Display name <span className="text-red-500">*</span>
          <span className="ml-2 text-xs font-normal text-gray-500">shown on bookings</span>
        </label>
        <input
          className="input"
          placeholder="Margaret W"
          value={displayName}
          onChange={e => { setDisplayName(e.target.value); setAutoDisplay(false) }}
        />
        {autoDisplay && (
          <p className="text-xs text-gray-500 mt-1">
            Auto-generated from full name. Edit to customise.
          </p>
        )}
      </div>

      <div className="form-group">
        <label className="label">Room number <span className="text-red-500">*</span></label>
        <input
          className="input"
          placeholder="12"
          value={roomNumber}
          onChange={e => setRoomNumber(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label className="label">Notes <span className="text-xs font-normal text-gray-500">(optional)</span></label>
        <textarea
          className="input min-h-[80px] resize-y"
          placeholder="Prefers mornings. Has a wash and set every 4 weeks."
          value={notes}
          onChange={e => setNotes(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="label">Mobility / support notes <span className="text-xs font-normal text-gray-500">(optional)</span></label>
        <textarea
          className="input min-h-[72px] resize-y"
          placeholder="Wheelchair user. Needs extra time to transfer."
          value={supportNotes}
          onChange={e => setSupportNotes(e.target.value)}
        />
        <p className="text-xs text-gray-500 mt-1">Visible to staff only to help plan the appointment.</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" disabled={saving} className="btn-primary flex-1">
          {saving ? 'Saving…' : (initial?.id ? 'Save changes' : 'Add resident')}
        </button>
      </div>
    </form>
  )
}
