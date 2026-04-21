'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { IS_DEMO, MOCK_SETTINGS } from '@/lib/mock-data'
import type { AppSettings } from '@/types'

const DEFAULT_SETTINGS: AppSettings = {
  id: '',
  weekly_hairdresser_day: 3,
  default_start_time: '10:00',
  default_finish_time: '16:00',
  allowed_durations: [15, 30, 45, 60],
  privacy_display_mode: 'display_name',
  updated_at: '',
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading]   = useState(true)
  const supabase = createClient()

  async function load() {
    if (IS_DEMO) { setSettings(MOCK_SETTINGS); setLoading(false); return }
    const { data } = await supabase
      .from('app_settings')
      .select('*')
      .limit(1)
      .single()
    if (data) setSettings(data)
    setLoading(false)
  }

  async function save(updates: Partial<AppSettings>) {
    const { data, error } = await supabase
      .from('app_settings')
      .upsert({ ...settings, ...updates, id: settings.id || undefined })
      .select()
      .single()
    if (data) setSettings(data)
    return { error }
  }

  useEffect(() => { load() }, [])

  return { settings, loading, save, reload: load }
}
