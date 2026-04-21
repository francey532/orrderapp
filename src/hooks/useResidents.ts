'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { IS_DEMO, MOCK_RESIDENTS } from '@/lib/mock-data'
import type { Resident } from '@/types'

export function useResidents(includeInactive = false) {
  const [residents, setResidents] = useState<Resident[]>([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState<string | null>(null)
  const supabase = createClient()

  async function load() {
    setLoading(true)
    if (IS_DEMO) { setResidents(MOCK_RESIDENTS.filter(r => includeInactive || r.is_active)); setLoading(false); return }
    let q = supabase.from('residents').select('*').order('full_name')
    if (!includeInactive) q = q.eq('is_active', true)
    const { data, error: err } = await q
    if (err) setError(err.message)
    else setResidents(data ?? [])
    setLoading(false)
  }

  async function addResident(resident: Omit<Resident, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error: err } = await supabase
      .from('residents')
      .insert(resident)
      .select()
      .single()
    if (err) return { error: err.message }
    setResidents(prev => [...prev, data].sort((a, b) => a.full_name.localeCompare(b.full_name)))
    return { data }
  }

  async function updateResident(id: string, updates: Partial<Resident>) {
    const { data, error: err } = await supabase
      .from('residents')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (err) return { error: err.message }
    setResidents(prev =>
      prev.map(r => r.id === id ? data : r).sort((a, b) => a.full_name.localeCompare(b.full_name))
    )
    return { data }
  }

  async function archiveResident(id: string) {
    return updateResident(id, { is_active: false })
  }

  async function restoreResident(id: string) {
    return updateResident(id, { is_active: true })
  }

  useEffect(() => { load() }, [includeInactive])

  return { residents, loading, error, reload: load, addResident, updateResident, archiveResident, restoreResident }
}
