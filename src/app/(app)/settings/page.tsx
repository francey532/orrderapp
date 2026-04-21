'use client'

import { useState, useEffect } from 'react'
import { useSettings } from '@/hooks/useSettings'
import { useBlockedTimes } from '@/hooks/useBlockedTimes'
import { useAuth } from '@/hooks/useAuth'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import { useToast } from '@/components/ui/Toast'
import { DAY_NAMES, formatTime } from '@/lib/utils'
import type { AppSettings, BlockedTime, DayOfWeek } from '@/types'

export default function SettingsPage() {
  const { settings, loading, save } = useSettings()
  const { blockedTimes, addBlockedTime, deleteBlockedTime } = useBlockedTimes()
  const { user, signOut } = useAuth()
  const { toast } = useToast()

  const [saving, setSaving]   = useState(false)
  const [day, setDay]         = useState<DayOfWeek>(settings.weekly_hairdresser_day)
  const [startTime, setStartTime] = useState(settings.default_start_time)
  const [finishTime, setFinishTime] = useState(settings.default_finish_time)
  const [durations, setDurations] = useState<number[]>(settings.allowed_durations)
  const [privacy, setPrivacy] = useState(settings.privacy_display_mode)

  const [showBlockModal, setShowBlockModal] = useState(false)
  const [deleteBlockTarget, setDeleteBlockTarget] = useState<BlockedTime | null>(null)

  const [newBlockLabel, setNewBlockLabel] = useState('Lunch break')
  const [newBlockStart, setNewBlockStart] = useState('12:30')
  const [newBlockEnd, setNewBlockEnd]     = useState('13:00')
  const [newBlockRecurring, setNewBlockRecurring] = useState(true)

  // Sync form when settings load
  useEffect(() => {
    setDay(settings.weekly_hairdresser_day)
    setStartTime(settings.default_start_time)
    setFinishTime(settings.default_finish_time)
    setDurations(settings.allowed_durations)
    setPrivacy(settings.privacy_display_mode)
  }, [settings])

  function toggleDuration(d: number) {
    setDurations(prev =>
      prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort((a, b) => a - b)
    )
  }

  async function handleSave() {
    if (durations.length === 0) { toast('Select at least one appointment length.', 'error'); return }
    if (startTime >= finishTime) { toast('Finish time must be after start time.', 'error'); return }
    setSaving(true)
    const { error } = await save({
      weekly_hairdresser_day: day,
      default_start_time:     startTime,
      default_finish_time:    finishTime,
      allowed_durations:      durations,
      privacy_display_mode:   privacy,
    })
    setSaving(false)
    if (error) toast(error.message, 'error')
    else toast('Settings saved')
  }

  async function handleAddBlock() {
    if (!newBlockLabel.trim()) return
    if (newBlockStart >= newBlockEnd) { toast('End time must be after start time', 'error'); return }
    const payload: Omit<BlockedTime, 'id' | 'created_at'> = {
      blocked_date: null,
      day_of_week: newBlockRecurring ? day : null,
      start_time: newBlockStart,
      end_time: newBlockEnd,
      label: newBlockLabel.trim(),
    }
    if (!newBlockRecurring) {
      // one-off — need a specific date; use next occurrence
      const { getAllHairdresserDates } = await import('@/lib/utils')
      const dates = getAllHairdresserDates(day, 1)
      payload.blocked_date = dates[0]
      payload.day_of_week = null
    }
    const result = await addBlockedTime(payload)
    if (result.error) toast(result.error, 'error')
    else { toast('Break added'); setShowBlockModal(false) }
  }

  async function handleDeleteBlock() {
    if (!deleteBlockTarget) return
    const result = await deleteBlockedTime(deleteBlockTarget.id)
    if (result.error) toast(result.error, 'error')
    else toast('Break removed')
    setDeleteBlockTarget(null)
  }

  if (loading) return <PageLoading />

  return (
    <div>
      <h1 className="page-title mb-6">Settings</h1>

      {/* Hairdresser schedule */}
      <section className="card p-5 mb-4">
        <h2 className="section-title">Hairdresser schedule</h2>
        <div className="space-y-4">

          <div className="form-group">
            <label className="label">Weekly visiting day</label>
            <div className="grid grid-cols-4 gap-2">
              {([1,2,3,4,5] as DayOfWeek[]).map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(d)}
                  className={`px-3 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                    day === d
                      ? 'bg-sage-600 border-sage-600 text-white'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-sage-400'
                  }`}
                >
                  {DAY_NAMES[d].slice(0, 3)}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Currently: <strong>{DAY_NAMES[day]}s</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Start time</label>
              <input
                type="time"
                className="input"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="label">Finish time</label>
              <input
                type="time"
                className="input"
                value={finishTime}
                onChange={e => setFinishTime(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="label">Allowed appointment lengths</label>
            <div className="flex gap-2 flex-wrap">
              {[15, 30, 45, 60].map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDuration(d)}
                  className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                    durations.includes(d)
                      ? 'bg-sage-600 border-sage-600 text-white'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-sage-400'
                  }`}
                >
                  {d} min
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Blocked times */}
      <section className="card p-5 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-title mb-0">Breaks &amp; blocked times</h2>
          <button onClick={() => setShowBlockModal(true)} className="btn-secondary text-sm px-3 py-2">
            + Add break
          </button>
        </div>

        {blockedTimes.length === 0 ? (
          <p className="text-sm text-gray-500">No breaks configured.</p>
        ) : (
          <div className="space-y-2">
            {blockedTimes.map(bt => (
              <div key={bt.id} className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-amber-800">{bt.label}</p>
                  <p className="text-xs text-amber-600">
                    {formatTime(bt.start_time.slice(0, 5))} – {formatTime(bt.end_time.slice(0, 5))}
                    {bt.day_of_week !== null ? ` · Every ${DAY_NAMES[bt.day_of_week]}` : ` · ${bt.blocked_date}`}
                  </p>
                </div>
                <button
                  onClick={() => setDeleteBlockTarget(bt)}
                  className="btn-ghost text-red-500 hover:bg-red-50 text-xs px-3 py-1.5"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Privacy */}
      <section className="card p-5 mb-4">
        <h2 className="section-title">Privacy display</h2>
        <p className="text-sm text-gray-500 mb-4">
          Controls how resident names appear on bookings and lists.
        </p>
        <div className="space-y-3">
          {[
            { value: 'display_name', label: 'Display name only', desc: 'e.g. Margaret W — privacy-friendly (recommended)' },
            { value: 'full_name',    label: 'Full name',         desc: 'e.g. Margaret Wilson — use only when needed' },
          ].map(opt => (
            <label key={opt.value} className="flex items-start gap-3 cursor-pointer">
              <input
                type="radio"
                name="privacy"
                value={opt.value}
                checked={privacy === opt.value}
                onChange={() => setPrivacy(opt.value as typeof privacy)}
                className="mt-1"
              />
              <div>
                <p className="text-sm font-semibold text-gray-800">{opt.label}</p>
                <p className="text-xs text-gray-500">{opt.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Save */}
      <button onClick={handleSave} disabled={saving} className="btn-primary w-full mb-4">
        {saving ? 'Saving…' : 'Save settings'}
      </button>

      {/* Account */}
      <section className="card p-5">
        <h2 className="section-title">Account</h2>
        <p className="text-sm text-gray-500 mb-3">Signed in as <strong>{user?.email}</strong></p>
        <button onClick={signOut} className="btn-danger w-full">Sign out</button>
      </section>

      {/* Add break modal */}
      <Modal open={showBlockModal} onClose={() => setShowBlockModal(false)} title="Add break or blocked time" size="sm">
        <div className="space-y-4">
          <div className="form-group">
            <label className="label">Label</label>
            <input className="input" value={newBlockLabel} onChange={e => setNewBlockLabel(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="form-group">
              <label className="label">Start</label>
              <input type="time" className="input" value={newBlockStart} onChange={e => setNewBlockStart(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">End</label>
              <input type="time" className="input" value={newBlockEnd} onChange={e => setNewBlockEnd(e.target.value)} />
            </div>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={newBlockRecurring}
              onChange={e => setNewBlockRecurring(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm text-gray-700">Repeat every {DAY_NAMES[day]}</span>
          </label>
          <div className="flex gap-3 pt-1">
            <button onClick={() => setShowBlockModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleAddBlock} className="btn-primary flex-1">Add break</button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteBlockTarget}
        onClose={() => setDeleteBlockTarget(null)}
        onConfirm={handleDeleteBlock}
        title="Remove break"
        message={`Remove the "${deleteBlockTarget?.label}" break?`}
        confirmLabel="Remove"
        danger
      />
    </div>
  )
}
