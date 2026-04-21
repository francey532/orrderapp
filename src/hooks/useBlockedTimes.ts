'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { IS_DEMO, MOCK_BLOCKED } from '@/lib/mock-data'
import type { BlockedTime } from '@/types'

export function useBlockedTimes() {
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  async function load() {
    if (IS_DEMO) { setBlockedTimes(MOCK_BLOCKED); setLoading(false); return }
    const { data } = await supabase
      .from('blocked_times')
      .select('*')
      .order('start_time')
    setBlockedTimes(data ?? [])
    setLoading(false)
  }

  function getBlockedForDate(date: string, dayOfWeek: number) {
    return blockedTimes
      .filter(bt =>
        (bt.blocked_date === date) ||
        (bt.blocked_date === null && bt.day_of_week === dayOfWeek)
      )
      .map(bt => ({ start: bt.start_time.slice(0, 5), end: bt.end_time.slice(0, 5), label: bt.label, id: bt.id }))
  }

  async function addBlockedTime(bt: Omit<BlockedTime, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('blocked_times')
      .insert(bt)
      .select()
      .single()
    if (error) return { error: error.message }
    setBlockedTimes(prev => [...prev, data].sort((a, b) => a.start_time.localeCompare(b.start_time)))
    return { data }
  }

  async function deleteBlockedTime(id: string) {
    const { error } = await supabase.from('blocked_times').delete().eq('id', id)
    if (error) return { error: error.message }
    setBlockedTimes(prev => prev.filter(bt => bt.id !== id))
    return {}
  }

  useEffect(() => { load() }, [])

  return { blockedTimes, loading, reload: load, getBlockedForDate, addBlockedTime, deleteBlockedTime }
}
