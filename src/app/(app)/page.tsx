'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { useSettings } from '@/hooks/useSettings'
import { useBookings } from '@/hooks/useBookings'
import { useBlockedTimes } from '@/hooks/useBlockedTimes'
import { useAuth } from '@/hooks/useAuth'
import { BookingCard } from '@/components/bookings/BookingCard'
import { PageLoading } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import {
  getNextHairdresserDate,
  getAllHairdresserDates,
  formatDate,
  buildTimeSlots,
  DAY_NAMES,
} from '@/lib/utils'

export default function DashboardPage() {
  const { settings, loading: settingsLoading } = useSettings()
  const { user } = useAuth()

  const nextDate = useMemo(
    () => format(getNextHairdresserDate(settings.weekly_hairdresser_day), 'yyyy-MM-dd'),
    [settings.weekly_hairdresser_day]
  )

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const isHairdresserToday = todayStr === nextDate ||
    new Date(todayStr).getDay() === settings.weekly_hairdresser_day

  const { bookings: nextBookings, loading: bookingsLoading } = useBookings(nextDate)
  const { bookings: todayBookings } = useBookings(isHairdresserToday ? todayStr : undefined)
  const { getBlockedForDate } = useBlockedTimes()

  const blocked = useMemo(
    () => getBlockedForDate(nextDate, new Date(nextDate + 'T12:00').getDay()),
    [nextDate, getBlockedForDate]
  )

  const slots = useMemo(() => {
    if (!nextDate) return []
    return buildTimeSlots(
      settings.default_start_time,
      settings.default_finish_time,
      settings.allowed_durations[0] ?? 15,
      nextBookings,
      blocked
    )
  }, [settings, nextBookings, blocked, nextDate])

  const activeBookings = nextBookings.filter(b => b.status !== 'cancelled')
  const freeSlots = slots.filter(s => s.available).length

  const daysUntil = Math.round(
    (new Date(nextDate).getTime() - new Date(todayStr).getTime()) / (1000 * 60 * 60 * 24)
  )

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  if (settingsLoading) return <PageLoading />

  return (
    <div>
      {/* Greeting */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{greeting} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">{format(new Date(), 'EEEE d MMMM yyyy')}</p>
      </div>

      {/* Next visit hero card */}
      <div className="rounded-2xl bg-gradient-to-br from-sage-600 to-sage-700 text-white p-5 mb-5 shadow-lg">
        <p className="text-sage-200 text-xs font-semibold uppercase tracking-wide mb-1">Next hairdresser visit</p>
        <p className="text-xl font-bold mb-0.5">{formatDate(nextDate)}</p>
        <p className="text-sage-200 text-sm">
          {daysUntil === 0
            ? 'Today!'
            : daysUntil === 1
              ? 'Tomorrow'
              : `In ${daysUntil} days`}
          {' · '}{DAY_NAMES[settings.weekly_hairdresser_day]}s
        </p>
        <div className="mt-4 flex gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold">{activeBookings.length}</p>
            <p className="text-sage-200 text-xs">Booked</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{freeSlots}</p>
            <p className="text-sage-200 text-xs">Free slots</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{blocked.length}</p>
            <p className="text-sage-200 text-xs">Breaks</p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Link href="/bookings/new" className="card p-4 flex flex-col items-center gap-2 hover:shadow-md transition-shadow active:scale-95 text-center">
          <span className="text-3xl">➕</span>
          <span className="text-sm font-semibold text-gray-700">New booking</span>
        </Link>
        <Link href={`/schedule`} className="card p-4 flex flex-col items-center gap-2 hover:shadow-md transition-shadow active:scale-95 text-center">
          <span className="text-3xl">📅</span>
          <span className="text-sm font-semibold text-gray-700">View schedule</span>
        </Link>
        <Link href="/residents" className="card p-4 flex flex-col items-center gap-2 hover:shadow-md transition-shadow active:scale-95 text-center">
          <span className="text-3xl">👥</span>
          <span className="text-sm font-semibold text-gray-700">Residents</span>
        </Link>
        <Link href="/settings" className="card p-4 flex flex-col items-center gap-2 hover:shadow-md transition-shadow active:scale-95 text-center">
          <span className="text-3xl">⚙️</span>
          <span className="text-sm font-semibold text-gray-700">Settings</span>
        </Link>
      </div>

      {/* Today's schedule (if today is hairdresser day) */}
      {isHairdresserToday && todayBookings.length > 0 && (
        <div className="mb-6">
          <h2 className="section-title">Today&apos;s appointments</h2>
          <div className="space-y-2">
            {todayBookings
              .filter(b => b.status !== 'cancelled')
              .map(b => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  privacyMode={settings.privacy_display_mode}
                  compact
                />
              ))}
          </div>
        </div>
      )}

      {/* Next visit bookings preview */}
      {!isHairdresserToday && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="section-title mb-0">Upcoming bookings</h2>
            <Link href="/schedule" className="text-sm text-sage-600 font-medium hover:underline">
              See all →
            </Link>
          </div>

          {bookingsLoading ? null : activeBookings.length === 0 ? (
            <EmptyState
              icon="📭"
              title="No bookings yet"
              description="The next visit has no appointments booked."
              action={<Link href="/bookings/new" className="btn-primary">Book an appointment</Link>}
            />
          ) : (
            <div className="space-y-2">
              {activeBookings.slice(0, 4).map(b => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  privacyMode={settings.privacy_display_mode}
                  compact
                />
              ))}
              {activeBookings.length > 4 && (
                <Link href="/schedule" className="block text-center text-sm text-sage-600 font-medium py-2 hover:underline">
                  +{activeBookings.length - 4} more…
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
