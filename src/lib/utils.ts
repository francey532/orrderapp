import { type ClassValue, clsx } from 'clsx'
import { format, parseISO, addMinutes, isValid } from 'date-fns'
import type { Resident, TimeSlot, Booking, AppSettings } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatResidentName(resident: Resident, mode: 'display_name' | 'full_name'): string {
  if (mode === 'full_name') return resident.full_name
  if (resident.display_name) return resident.display_name
  // Auto-generate: First name + surname initial
  const parts = resident.full_name.trim().split(' ')
  if (parts.length === 1) return parts[0]
  return `${parts[0]} ${parts[parts.length - 1][0]}`
}

export function formatTime(time: string): string {
  // time is HH:MM
  const [h, m] = time.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m)
  return format(d, 'h:mm a')
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEEE d MMMM yyyy')
  } catch {
    return dateStr
  }
}

export function formatDateShort(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEE d MMM')
  } catch {
    return dateStr
  }
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function addMinutesToTime(time: string, mins: number): string {
  const base = new Date()
  const [h, m] = time.split(':').map(Number)
  base.setHours(h, m, 0, 0)
  const result = addMinutes(base, mins)
  return format(result, 'HH:mm')
}

export function buildTimeSlots(
  startTime: string,
  finishTime: string,
  duration: number,
  existingBookings: Booking[],
  blockedPeriods: { start: string; end: string }[]
): TimeSlot[] {
  const slots: TimeSlot[] = []
  const startMins = timeToMinutes(startTime)
  const finishMins = timeToMinutes(finishTime)

  for (let t = startMins; t + duration <= finishMins; t += duration) {
    const slotStart = minutesToTime(t)
    const slotEnd = minutesToTime(t + duration)

    const isBooked = existingBookings.some(b => {
      if (b.status === 'cancelled') return false
      const bStart = timeToMinutes(b.start_time)
      const bEnd = timeToMinutes(b.end_time)
      return t < bEnd && t + duration > bStart
    })

    const isBlocked = blockedPeriods.some(p => {
      const pStart = timeToMinutes(p.start)
      const pEnd = timeToMinutes(p.end)
      return t < pEnd && t + duration > pStart
    })

    slots.push({ start: slotStart, end: slotEnd, available: !isBooked && !isBlocked })
  }

  return slots
}

export function getNextHairdresserDate(dayOfWeek: number): Date {
  const now = new Date()
  const today = now.getDay()
  let daysAhead = dayOfWeek - today
  if (daysAhead <= 0) daysAhead += 7
  const next = new Date(now)
  next.setDate(now.getDate() + daysAhead)
  return next
}

export function getAllHairdresserDates(dayOfWeek: number, weeksAhead = 8): string[] {
  const dates: string[] = []
  const now = new Date()
  const today = now.getDay()
  let daysAhead = dayOfWeek - today
  if (daysAhead < 0) daysAhead += 7
  for (let i = 0; i < weeksAhead; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() + daysAhead + i * 7)
    dates.push(format(d, 'yyyy-MM-dd'))
  }
  return dates
}

export function getPastHairdresserDates(dayOfWeek: number, weeksBack = 8): string[] {
  const dates: string[] = []
  const now = new Date()
  const today = now.getDay()
  let daysBehind = today - dayOfWeek
  if (daysBehind <= 0) daysBehind += 7
  for (let i = 1; i <= weeksBack; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() - daysBehind - (i - 1) * 7)
    dates.push(format(d, 'yyyy-MM-dd'))
  }
  return dates.reverse()
}

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const STATUS_LABELS: Record<string, string> = {
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const STATUS_COLORS: Record<string, string> = {
  scheduled: 'bg-sage-100 text-sage-800',
  completed: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-red-100 text-red-700 line-through',
}
