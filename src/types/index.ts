export type PrivacyMode = 'display_name' | 'full_name'

export type BookingStatus = 'scheduled' | 'completed' | 'cancelled'

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface Resident {
  id: string
  full_name: string
  display_name: string
  room_number: string
  notes: string | null
  support_notes: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Booking {
  id: string
  resident_id: string
  booking_date: string       // YYYY-MM-DD
  start_time: string         // HH:MM
  end_time: string           // HH:MM
  duration_minutes: number
  service_type: string | null
  notes: string | null
  status: BookingStatus
  created_by: string | null
  created_at: string
  updated_at: string
  resident?: Resident
}

export interface BlockedTime {
  id: string
  blocked_date: string | null   // null = recurring every week
  day_of_week: DayOfWeek | null // for recurring blocks
  start_time: string
  end_time: string
  label: string
  created_at: string
}

export interface AppSettings {
  id: string
  weekly_hairdresser_day: DayOfWeek  // 0=Sun … 6=Sat
  default_start_time: string          // HH:MM
  default_finish_time: string         // HH:MM
  allowed_durations: number[]         // [15, 30, 45, 60]
  privacy_display_mode: PrivacyMode
  updated_at: string
}

export interface TimeSlot {
  start: string   // HH:MM
  end: string     // HH:MM
  available: boolean
}
