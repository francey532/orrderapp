'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { IS_DEMO, MOCK_BOOKINGS } from '@/lib/mock-data'
import type { Booking } from '@/types'

export function useBookings(date?: string) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState<string | null>(null)
  const supabase = createClient()

  async function load(targetDate?: string) {
    setLoading(true)
    if (IS_DEMO) {
      const filtered = targetDate ? MOCK_BOOKINGS.filter(b => b.booking_date === targetDate) : MOCK_BOOKINGS
      setBookings(filtered)
      setLoading(false)
      return
    }
    let q = supabase
      .from('bookings')
      .select('*, resident:residents(*)')
      .order('start_time')
    if (targetDate) q = q.eq('booking_date', targetDate)
    const { data, error: err } = await q
    if (err) setError(err.message)
    else setBookings(data ?? [])
    setLoading(false)
  }

  async function createBooking(booking: {
    resident_id: string
    booking_date: string
    start_time: string
    end_time: string
    duration_minutes: number
    service_type?: string
    notes?: string
  }) {
    const { data: existing } = await supabase
      .from('bookings')
      .select('id')
      .eq('booking_date', booking.booking_date)
      .neq('status', 'cancelled')
      .lt('start_time', booking.end_time)
      .gt('end_time', booking.start_time)
      .limit(1)

    if (existing && existing.length > 0) {
      return { error: 'That time slot overlaps with an existing booking.' }
    }

    const { data, error: err } = await supabase
      .from('bookings')
      .insert({ ...booking, status: 'scheduled' })
      .select('*, resident:residents(*)')
      .single()

    if (err) return { error: err.message }
    setBookings(prev => [...prev, data].sort((a, b) => a.start_time.localeCompare(b.start_time)))
    return { data }
  }

  async function updateBooking(id: string, updates: Partial<Booking>) {
    // Check for overlap if time is being changed
    if (updates.start_time || updates.end_time || updates.booking_date) {
      const current = bookings.find(b => b.id === id)
      if (current) {
        const newDate  = updates.booking_date  ?? current.booking_date
        const newStart = updates.start_time    ?? current.start_time
        const newEnd   = updates.end_time      ?? current.end_time
        const { data: existing } = await supabase
          .from('bookings')
          .select('id')
          .eq('booking_date', newDate)
          .neq('status', 'cancelled')
          .neq('id', id)
          .lt('start_time', newEnd)
          .gt('end_time', newStart)
          .limit(1)
        if (existing && existing.length > 0) {
          return { error: 'That time slot overlaps with an existing booking.' }
        }
      }
    }

    const { data, error: err } = await supabase
      .from('bookings')
      .update(updates)
      .eq('id', id)
      .select('*, resident:residents(*)')
      .single()

    if (err) return { error: err.message }
    setBookings(prev => prev.map(b => b.id === id ? data : b))
    return { data }
  }

  async function cancelBooking(id: string) {
    return updateBooking(id, { status: 'cancelled' })
  }

  async function completeBooking(id: string) {
    return updateBooking(id, { status: 'completed' })
  }

  useEffect(() => { load(date) }, [date])

  return { bookings, loading, error, reload: () => load(date), createBooking, updateBooking, cancelBooking, completeBooking }
}

export function useAllBookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading]   = useState(true)
  const supabase = createClient()

  async function load() {
    const { data } = await supabase
      .from('bookings')
      .select('*, resident:residents(*)')
      .order('booking_date', { ascending: false })
      .order('start_time')
    setBookings(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  return { bookings, loading, reload: load }
}
