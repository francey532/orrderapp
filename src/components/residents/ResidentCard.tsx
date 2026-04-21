'use client'

import Link from 'next/link'
import { cn, formatResidentName } from '@/lib/utils'
import type { Resident } from '@/types'
import type { PrivacyMode } from '@/types'

interface ResidentCardProps {
  resident: Resident
  privacyMode: PrivacyMode
  onEdit: (r: Resident) => void
  onArchive: (r: Resident) => void
  onRestore?: (r: Resident) => void
}

export function ResidentCard({ resident, privacyMode, onEdit, onArchive, onRestore }: ResidentCardProps) {
  const name = formatResidentName(resident, privacyMode)

  return (
    <div className={cn(
      'card p-4 flex items-start gap-4',
      !resident.is_active && 'opacity-60'
    )}>
      {/* Avatar */}
      <div className={cn(
        'flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-lg font-bold text-white',
        resident.is_active ? 'bg-sage-500' : 'bg-gray-400'
      )}>
        {name[0]?.toUpperCase()}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold text-gray-900 text-base">{name}</p>
            <p className="text-sm text-gray-500">Room {resident.room_number}</p>
          </div>
          {!resident.is_active && (
            <span className="badge bg-gray-100 text-gray-500 shrink-0">Archived</span>
          )}
        </div>

        {resident.support_notes && (
          <div className="mt-2 flex items-start gap-1.5">
            <span className="text-sm">♿</span>
            <p className="text-xs text-warm-700 bg-warm-50 rounded-lg px-2 py-1 leading-tight">
              {resident.support_notes}
            </p>
          </div>
        )}

        {resident.notes && (
          <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{resident.notes}</p>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-3">
          <Link
            href={`/residents/${resident.id}`}
            className="btn-ghost text-xs px-3 py-1.5"
          >
            View history
          </Link>
          <button
            onClick={() => onEdit(resident)}
            className="btn-ghost text-xs px-3 py-1.5"
          >
            Edit
          </button>
          {resident.is_active ? (
            <button
              onClick={() => onArchive(resident)}
              className="btn-ghost text-xs px-3 py-1.5 text-red-500 hover:bg-red-50"
            >
              Archive
            </button>
          ) : onRestore && (
            <button
              onClick={() => onRestore(resident)}
              className="btn-ghost text-xs px-3 py-1.5 text-sage-600 hover:bg-sage-50"
            >
              Restore
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
