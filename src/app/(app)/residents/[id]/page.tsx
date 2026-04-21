'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { useSettings } from '@/hooks/useSettings'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate, formatTime, formatResidentName, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { Resident, Booking } from '@/types'

export default function ResidentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { settings } = useSettings()
  const supabase = createClient()

  const [resident, setResident] = useState<Resident | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: r }, { data: b }] = await Promise.all([
        supabase.from('residents').select('*').eq('id', id).single(),
        supabase.from('bookings').select('*').eq('resident_id', id)
          .order('booking_date', { ascending: false })
          .order('start_time'),
      ])
      setResident(r)
      setBookings(b ?? [])
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <PageLoading />
  if (!resident) return <EmptyState icon="❓" title="Resident not found" action={<button onClick={() => router.push('/residents')} className="btn-secondary">Back to residents</button>} />

  const name = formatResidentName(resident, settings.privacy_display_mode)
  const upcoming = bookings.filter(b => b.booking_date >= new Date().toISOString().slice(0, 10) && b.status === 'scheduled')
  const past = bookings.filter(b => b.booking_date < new Date().toISOString().slice(0, 10) || b.status !== 'scheduled')

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/residents" className="btn-ghost px-3 py-2 text-sm">← Back</Link>
      </div>

      {/* Header card */}
      <div className="card p-5 mb-5">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-sage-500 flex items-center justify-center text-white text-2xl font-bold shrink-0">
            {name[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">{name}</h1>
            {settings.privacy_display_mode === 'display_name' && (
              <p className="text-sm text-gray-500">Full name: {resident.full_name}</p>
            )}
            <p className="text-sm text-gray-500 mt-0.5">Room {resident.room_number}</p>
            {!resident.is_active && (
              <span className="badge bg-gray-100 text-gray-500 mt-2 inline-block">Archived</span>
            )}
          </div>
        </div>

        {resident.support_notes && (
          <div className="mt-4 bg-warm-50 border border-warm-200 rounded-xl p-3">
            <p className="text-xs font-semibold text-warm-700 mb-0.5">Support notes</p>
            <p className="text-sm text-warm-800">{resident.support_notes}</p>
          </div>
        )}

        {resident.notes && (
          <div className="mt-3">
            <p className="text-xs font-semibold text-gray-500 mb-0.5">Notes</p>
            <p className="text-sm text-gray-600">{resident.notes}</p>
          </div>
        )}
      </div>

      {/* Quick book */}
      <div className="mb-6">
        <Link href={`/bookings/new?resident=${resident.id}`} className="btn-primary w-full">
          Book appointment
        </Link>
      </div>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div className="mb-5">
          <h2 className="section-title">Upcoming appointments</h2>
          <div className="space-y-2">
            {upcoming.map(b => (
              <BookingRow key={b.id} booking={b} />
            ))}
          </div>
        </div>
      )}

      {/* History */}
      <div>
        <h2 className="section-title">History</h2>
        {past.length === 0 ? (
          <EmptyState icon="📋" title="No past appointments" />
        ) : (
          <div className="space-y-2">
            {past.map(b => (
              <BookingRow key={b.id} booking={b} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function BookingRow({ booking: b }: { booking: Booking }) {
  return (
    <div className="card px-4 py-3 flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-gray-800">
          {formatDate(b.booking_date)}
        </p>
        <p className="text-xs text-gray-500">
          {formatTime(b.start_time)} – {formatTime(b.end_time)}
          {b.service_type && ` · ${b.service_type}`}
        </p>
      </div>
      <span className={cn('badge shrink-0', STATUS_COLORS[b.status])}>
        {STATUS_LABELS[b.status]}
      </span>
    </div>
  )
}
