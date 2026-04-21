'use client'

import { useMemo } from 'react'
import { cn, buildTimeSlots, formatTime } from '@/lib/utils'
import type { Booking } from '@/types'

interface TimeSlotPickerProps {
  startTime: string
  finishTime: string
  duration: number
  existingBookings: Booking[]
  blockedPeriods: { start: string; end: string }[]
  selected: string | null
  onSelect: (start: string) => void
  excludeBookingId?: string
}

export function TimeSlotPicker({
  startTime, finishTime, duration, existingBookings, blockedPeriods,
  selected, onSelect, excludeBookingId
}: TimeSlotPickerProps) {
  const filteredBookings = useMemo(
    () => existingBookings.filter(b => b.id !== excludeBookingId),
    [existingBookings, excludeBookingId]
  )

  const slots = useMemo(
    () => buildTimeSlots(startTime, finishTime, duration, filteredBookings, blockedPeriods),
    [startTime, finishTime, duration, filteredBookings, blockedPeriods]
  )

  if (slots.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p className="text-4xl mb-2">⏰</p>
        <p className="text-sm">No slots available for this day and duration.</p>
      </div>
    )
  }

  const available = slots.filter(s => s.available)

  return (
    <div>
      {available.length === 0 && (
        <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-700">
          All slots on this day are taken or blocked.
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        {slots.map(slot => {
          const isSelected = selected === slot.start
          return (
            <button
              key={slot.start}
              type="button"
              disabled={!slot.available}
              onClick={() => slot.available && onSelect(slot.start)}
              className={cn(
                'rounded-xl px-2 py-3 text-sm font-semibold transition-all duration-100 border-2',
                isSelected
                  ? 'bg-sage-600 border-sage-600 text-white shadow-md scale-105'
                  : slot.available
                    ? 'bg-white border-sage-200 text-sage-700 hover:border-sage-400 hover:bg-sage-50'
                    : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed line-through',
              )}
            >
              {formatTime(slot.start)}
            </button>
          )
        })}
      </div>
      <p className="text-xs text-gray-400 mt-3 text-right">
        {available.length} of {slots.length} slots available
      </p>
    </div>
  )
}
