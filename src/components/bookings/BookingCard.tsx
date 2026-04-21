'use client'

import { cn, formatResidentName, formatTime, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils'
import type { Booking } from '@/types'
import type { PrivacyMode } from '@/types'

interface BookingCardProps {
  booking: Booking
  privacyMode: PrivacyMode
  onEdit?: (b: Booking) => void
  onCancel?: (b: Booking) => void
  onComplete?: (b: Booking) => void
  compact?: boolean
}

export function BookingCard({ booking: b, privacyMode, onEdit, onCancel, onComplete, compact = false }: BookingCardProps) {
  const name = b.resident
    ? formatResidentName(b.resident, privacyMode)
    : 'Unknown resident'

  const isCancelled = b.status === 'cancelled'
  const isCompleted = b.status === 'completed'

  return (
    <div className={cn(
      'card px-4 py-3',
      isCancelled && 'opacity-50',
    )}>
      <div className="flex items-start gap-3">
        {/* Time column */}
        <div className="text-right shrink-0 w-16">
          <p className="text-sm font-bold text-gray-800">{formatTime(b.start_time)}</p>
          <p className="text-xs text-gray-400">{b.duration_minutes}m</p>
        </div>

        {/* Divider */}
        <div className={cn(
          'w-0.5 self-stretch rounded-full shrink-0 mt-0.5',
          b.status === 'scheduled' && 'bg-sage-400',
          b.status === 'completed' && 'bg-blue-400',
          b.status === 'cancelled' && 'bg-gray-300',
        )} />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 text-base leading-tight">{name}</p>
              {b.resident && (
                <p className="text-xs text-gray-500">Room {b.resident.room_number}</p>
              )}
            </div>
            <span className={cn('badge shrink-0', STATUS_COLORS[b.status])}>
              {STATUS_LABELS[b.status]}
            </span>
          </div>

          {b.service_type && (
            <p className="text-sm text-gray-600 mt-1">{b.service_type}</p>
          )}

          {b.resident?.support_notes && (
            <div className="mt-1.5 text-xs text-warm-700 bg-warm-50 rounded-lg px-2 py-1">
              ♿ {b.resident.support_notes}
            </div>
          )}

          {b.notes && (
            <p className="text-xs text-gray-500 mt-1 italic">{b.notes}</p>
          )}

          {/* Actions */}
          {!compact && !isCancelled && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {!isCompleted && onComplete && (
                <button
                  onClick={() => onComplete(b)}
                  className="btn-ghost text-xs px-3 py-1.5 text-blue-600 hover:bg-blue-50"
                >
                  ✓ Mark done
                </button>
              )}
              {onEdit && (
                <button
                  onClick={() => onEdit(b)}
                  className="btn-ghost text-xs px-3 py-1.5"
                >
                  Edit
                </button>
              )}
              {!isCompleted && onCancel && (
                <button
                  onClick={() => onCancel(b)}
                  className="btn-ghost text-xs px-3 py-1.5 text-red-500 hover:bg-red-50"
                >
                  Cancel
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
