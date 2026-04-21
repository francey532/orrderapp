'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useSettings } from '@/hooks/useSettings'
import { useBookings } from '@/hooks/useBookings'
import { useBlockedTimes } from '@/hooks/useBlockedTimes'
import { BookingCard } from '@/components/bookings/BookingCard'
import { BookingForm } from '@/components/bookings/BookingForm'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'
import {
  getAllHairdresserDates,
  getPastHairdresserDates,
  formatDate,
  formatDateShort,
  formatTime,
  buildTimeSlots,
  DAY_NAMES,
  timeToMinutes,
  minutesToTime,
} from '@/lib/utils'
import type { Booking } from '@/types'

export default function SchedulePage() {
  const { settings, loading: settingsLoading } = useSettings()
  const { toast } = useToast()

  const futureDates = useMemo(
    () => getAllHairdresserDates(settings.weekly_hairdresser_day, 8),
    [settings.weekly_hairdresser_day]
  )
  const pastDates = useMemo(
    () => getPastHairdresserDates(settings.weekly_hairdresser_day, 4),
    [settings.weekly_hairdresser_day]
  )
  const allDates = [...pastDates, ...futureDates]

  const [selectedDate, setSelectedDate] = useState<string>(() => futureDates[0] ?? '')
  const [editBooking, setEditBooking]   = useState<Booking | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)

  const { bookings, loading: bookingsLoading, updateBooking, cancelBooking, completeBooking } =
    useBookings(selectedDate)
  const { getBlockedForDate } = useBlockedTimes()

  const blocked = useMemo(
    () => getBlockedForDate(selectedDate, new Date(selectedDate + 'T12:00:00').getDay()),
    [selectedDate, getBlockedForDate]
  )

  const dayOfWeek = selectedDate ? new Date(selectedDate + 'T12:00:00').getDay() : settings.weekly_hairdresser_day

  const slots = useMemo(() => {
    if (!selectedDate) return []
    return buildTimeSlots(
      settings.default_start_time,
      settings.default_finish_time,
      15, // 15-min resolution for the visual grid
      bookings,
      blocked
    )
  }, [selectedDate, settings, bookings, blocked])

  const activeBookings = bookings.filter(b => b.status !== 'cancelled')
  const freeSlots = slots.filter(s => s.available).length

  async function handleEditSave(data: Parameters<typeof updateBooking>[1]) {
    if (!editBooking) return { error: 'No booking selected' }
    const result = await updateBooking(editBooking.id, {
      ...data,
      duration_minutes: data.duration_minutes,
    })
    if (result.error) return { error: result.error }
    toast('Booking updated')
    setEditBooking(null)
    return {}
  }

  async function handleCancel() {
    if (!cancelTarget) return
    const result = await cancelBooking(cancelTarget.id)
    if (result.error) toast(result.error, 'error')
    else toast('Booking cancelled')
    setCancelTarget(null)
  }

  async function handleComplete(b: Booking) {
    const result = await completeBooking(b.id)
    if (result.error) toast(result.error, 'error')
    else toast(`Marked as done ✓`)
  }

  if (settingsLoading) return <PageLoading />

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Schedule</h1>
        <Link href="/bookings/new" className="btn-primary text-sm px-4 py-2.5">+ Book</Link>
      </div>

      {/* Date strip */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scroll-smooth-ios -mx-1 px-1">
        {allDates.map(d => {
          const isPast = d < new Date().toISOString().slice(0, 10)
          const isSelected = d === selectedDate
          const dateObj = new Date(d + 'T12:00')
          return (
            <button
              key={d}
              onClick={() => setSelectedDate(d)}
              className={`shrink-0 flex flex-col items-center px-3 py-2 rounded-xl border-2 min-w-[60px] transition-all ${
                isSelected
                  ? 'bg-sage-600 border-sage-600 text-white'
                  : isPast
                    ? 'bg-white border-gray-200 text-gray-400'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-sage-300'
              }`}
            >
              <span className="text-[10px] font-semibold uppercase leading-none">
                {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dateObj.getDay()]}
              </span>
              <span className="text-lg font-bold leading-tight">{dateObj.getDate()}</span>
              <span className="text-[10px]">{dateObj.toLocaleString('en-GB', { month: 'short' })}</span>
            </button>
          )
        })}
      </div>

      {/* Day summary */}
      {selectedDate && (
        <div className="card px-5 py-4 mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-gray-500">{formatDate(selectedDate)}</p>
            <p className="text-base font-semibold text-gray-900 mt-0.5">
              {activeBookings.length} booking{activeBookings.length !== 1 ? 's' : ''} &middot; {freeSlots} free slots
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-sage-400 inline-block" /> Available
            <span className="w-2 h-2 rounded-full bg-gray-300 inline-block ml-2" /> Taken
          </div>
        </div>
      )}

      {/* Blocked times */}
      {blocked.length > 0 && (
        <div className="mb-4 space-y-1.5">
          {blocked.map(bt => (
            <div key={bt.id} className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-amber-500">⛔</span>
              <div>
                <span className="text-sm font-semibold text-amber-800">{bt.label}</span>
                <span className="text-xs text-amber-600 ml-2">{formatTime(bt.start)} – {formatTime(bt.end)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bookings list */}
      {bookingsLoading ? (
        <PageLoading />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon="📭"
          title="No bookings yet"
          description="No appointments have been booked for this day."
          action={
            <Link href={`/bookings/new`} className="btn-primary">
              Book first appointment
            </Link>
          }
        />
      ) : (
        <div className="space-y-2">
          {bookings.map(b => (
            <BookingCard
              key={b.id}
              booking={b}
              privacyMode={settings.privacy_display_mode}
              onEdit={b.status === 'scheduled' ? setEditBooking : undefined}
              onCancel={b.status === 'scheduled' ? setCancelTarget : undefined}
              onComplete={b.status === 'scheduled' ? handleComplete : undefined}
            />
          ))}
        </div>
      )}

      {/* Edit modal */}
      <Modal open={!!editBooking} onClose={() => setEditBooking(null)} title="Edit booking" size="lg">
        {editBooking && (
          <BookingForm
            initial={editBooking}
            onSave={handleEditSave}
            onCancel={() => setEditBooking(null)}
          />
        )}
      </Modal>

      {/* Cancel confirm */}
      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancel booking"
        message={`Cancel this appointment for ${cancelTarget?.resident ? cancelTarget.resident.display_name : 'this resident'}? This cannot be undone.`}
        confirmLabel="Yes, cancel"
        danger
      />
    </div>
  )
}
