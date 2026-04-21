'use client'

import { useState, useEffect, useMemo } from 'react'
import { format } from 'date-fns'
import { useResidents } from '@/hooks/useResidents'
import { useSettings } from '@/hooks/useSettings'
import { useBookings } from '@/hooks/useBookings'
import { useBlockedTimes } from '@/hooks/useBlockedTimes'
import { TimeSlotPicker } from './TimeSlotPicker'
import { addMinutesToTime, getAllHairdresserDates, formatDate, DAY_NAMES } from '@/lib/utils'
import type { Booking } from '@/types'

const SERVICE_OPTIONS = [
  'Wash and set',
  'Trim',
  'Perm',
  'Colour',
  'Beard trim',
  'Blow dry',
  'Other',
]

interface BookingFormProps {
  initial?: Partial<Booking>
  prefillResidentId?: string
  onSave: (data: {
    resident_id: string
    booking_date: string
    start_time: string
    end_time: string
    duration_minutes: number
    service_type?: string
    notes?: string
  }) => Promise<{ error?: string }>
  onCancel: () => void
}

export function BookingForm({ initial, prefillResidentId, onSave, onCancel }: BookingFormProps) {
  const { settings } = useSettings()
  const { residents } = useResidents()
  const { getBlockedForDate } = useBlockedTimes()

  const hairdresserDates = useMemo(
    () => getAllHairdresserDates(settings.weekly_hairdresser_day, 10),
    [settings.weekly_hairdresser_day]
  )

  const [residentId, setResidentId]   = useState(prefillResidentId ?? initial?.resident_id ?? '')
  const [date, setDate]               = useState(initial?.booking_date ?? hairdresserDates[0] ?? '')
  const [duration, setDuration]       = useState(initial?.duration_minutes ?? settings.allowed_durations[1] ?? 30)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(initial?.start_time?.slice(0, 5) ?? null)
  const [serviceType, setServiceType] = useState(initial?.service_type ?? '')
  const [notes, setNotes]             = useState(initial?.notes ?? '')
  const [saving, setSaving]           = useState(false)
  const [error, setError]             = useState('')

  const { bookings: dayBookings } = useBookings(date)

  const blocked = useMemo(
    () => getBlockedForDate(date, new Date(date + 'T12:00:00').getDay()),
    [date, getBlockedForDate]
  )

  // Reset slot when date or duration changes
  useEffect(() => { setSelectedSlot(null) }, [date, duration])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!residentId) { setError('Please select a resident.'); return }
    if (!date)       { setError('Please choose a date.'); return }
    if (!selectedSlot) { setError('Please select a time slot.'); return }

    setSaving(true)
    setError('')
    const endTime = addMinutesToTime(selectedSlot, duration)

    const result = await onSave({
      resident_id:      residentId,
      booking_date:     date,
      start_time:       selectedSlot,
      end_time:         endTime,
      duration_minutes: duration,
      service_type:     serviceType || undefined,
      notes:            notes || undefined,
    })

    if (result.error) { setError(result.error); setSaving(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Resident */}
      <div className="form-group">
        <label className="label">Resident <span className="text-red-500">*</span></label>
        <select
          className="input"
          value={residentId}
          onChange={e => setResidentId(e.target.value)}
          required
        >
          <option value="">Select resident…</option>
          {residents.map(r => (
            <option key={r.id} value={r.id}>
              {r.display_name} — Room {r.room_number}
            </option>
          ))}
        </select>
      </div>

      {/* Date */}
      <div className="form-group">
        <label className="label">Appointment date <span className="text-red-500">*</span></label>
        <select
          className="input"
          value={date}
          onChange={e => setDate(e.target.value)}
          required
        >
          {hairdresserDates.map(d => (
            <option key={d} value={d}>
              {formatDate(d)} ({DAY_NAMES[new Date(d + 'T12:00').getDay()]})
            </option>
          ))}
        </select>
        <p className="text-xs text-gray-500 mt-1">
          Only {DAY_NAMES[settings.weekly_hairdresser_day]}s are available.
        </p>
      </div>

      {/* Duration */}
      <div className="form-group">
        <label className="label">Appointment length</label>
        <div className="flex gap-2 flex-wrap">
          {settings.allowed_durations.map(d => (
            <button
              key={d}
              type="button"
              onClick={() => setDuration(d)}
              className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                duration === d
                  ? 'bg-sage-600 border-sage-600 text-white'
                  : 'bg-white border-gray-300 text-gray-700 hover:border-sage-400'
              }`}
            >
              {d} min
            </button>
          ))}
        </div>
      </div>

      {/* Time slot picker */}
      {date && (
        <div className="form-group">
          <label className="label">Available time slots</label>
          <TimeSlotPicker
            startTime={settings.default_start_time}
            finishTime={settings.default_finish_time}
            duration={duration}
            existingBookings={dayBookings}
            blockedPeriods={blocked}
            selected={selectedSlot}
            onSelect={setSelectedSlot}
            excludeBookingId={initial?.id}
          />
        </div>
      )}

      {/* Service type */}
      <div className="form-group">
        <label className="label">Service type <span className="text-xs font-normal text-gray-500">(optional)</span></label>
        <select
          className="input"
          value={serviceType}
          onChange={e => setServiceType(e.target.value)}
        >
          <option value="">Not specified</option>
          {SERVICE_OPTIONS.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Notes */}
      <div className="form-group">
        <label className="label">Notes <span className="text-xs font-normal text-gray-500">(optional)</span></label>
        <textarea
          className="input min-h-[72px] resize-y"
          placeholder="Wheelchair access needed, prefers morning…"
          value={notes}
          onChange={e => setNotes(e.target.value)}
        />
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" disabled={saving || !selectedSlot} className="btn-primary flex-1">
          {saving ? 'Saving…' : (initial?.id ? 'Update booking' : 'Book appointment')}
        </button>
      </div>
    </form>
  )
}
