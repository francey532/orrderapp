import type { Resident, Booking, AppSettings, BlockedTime } from '@/types'
import { format, addDays } from 'date-fns'

// Next Wednesday
function nextWed(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = (3 - day + 7) % 7 || 7
  return format(addDays(d, diff), 'yyyy-MM-dd')
}

const WED = nextWed()

export const MOCK_SETTINGS: AppSettings = {
  id: 'mock',
  weekly_hairdresser_day: 3,
  default_start_time: '10:00',
  default_finish_time: '16:00',
  allowed_durations: [15, 30, 45, 60],
  privacy_display_mode: 'display_name',
  updated_at: new Date().toISOString(),
}

export const MOCK_RESIDENTS: Resident[] = [
  { id: '1', full_name: 'Margaret Wilson',  display_name: 'Margaret W',  room_number: '12', notes: 'Prefers mornings.',            support_notes: null,                             is_active: true, created_at: '', updated_at: '' },
  { id: '2', full_name: 'John Goodwin',     display_name: 'John G',      room_number: '5',  notes: 'Trim every 4 weeks.',          support_notes: 'Walks with a frame.',            is_active: true, created_at: '', updated_at: '' },
  { id: '3', full_name: 'Sheila Patterson', display_name: 'Sheila P',    room_number: '8',  notes: 'Perm every 6 weeks.',          support_notes: null,                             is_active: true, created_at: '', updated_at: '' },
  { id: '4', full_name: 'Dorothy Clarke',   display_name: 'Dorothy C',   room_number: '14', notes: 'Wash and set preferred.',      support_notes: 'Wheelchair user.',               is_active: true, created_at: '', updated_at: '' },
  { id: '5', full_name: 'Robert Hughes',    display_name: 'Robert H',    room_number: '3',  notes: 'Beard trim monthly.',          support_notes: null,                             is_active: true, created_at: '', updated_at: '' },
  { id: '6', full_name: 'Eileen Morris',    display_name: 'Eileen M',    room_number: '21', notes: 'Colour touch-up occasionally.',support_notes: null,                             is_active: true, created_at: '', updated_at: '' },
  { id: '7', full_name: 'George Turner',    display_name: 'George T',    room_number: '9',  notes: null,                           support_notes: null,                             is_active: true, created_at: '', updated_at: '' },
  { id: '8', full_name: 'Betty Andrews',    display_name: 'Betty A',     room_number: '17', notes: 'Very particular about style.', support_notes: null,                             is_active: true, created_at: '', updated_at: '' },
]

export const MOCK_BOOKINGS: Booking[] = [
  { id: 'b1', resident_id: '1', booking_date: WED, start_time: '10:00', end_time: '10:30', duration_minutes: 30, service_type: 'Wash and set', notes: 'Prefers sink near window', status: 'scheduled', created_by: null, created_at: '', updated_at: '', resident: MOCK_RESIDENTS[0] },
  { id: 'b2', resident_id: '2', booking_date: WED, start_time: '10:30', end_time: '10:45', duration_minutes: 15, service_type: 'Trim',         notes: null,                       status: 'scheduled', created_by: null, created_at: '', updated_at: '', resident: MOCK_RESIDENTS[1] },
  { id: 'b3', resident_id: '3', booking_date: WED, start_time: '11:00', end_time: '12:00', duration_minutes: 60, service_type: 'Perm',         notes: 'Full perm — extra time',   status: 'scheduled', created_by: null, created_at: '', updated_at: '', resident: MOCK_RESIDENTS[2] },
  { id: 'b4', resident_id: '4', booking_date: WED, start_time: '13:00', end_time: '13:30', duration_minutes: 30, service_type: 'Wash and set', notes: 'Wheelchair access needed', status: 'scheduled', created_by: null, created_at: '', updated_at: '', resident: MOCK_RESIDENTS[3] },
  { id: 'b5', resident_id: '5', booking_date: WED, start_time: '13:30', end_time: '13:45', duration_minutes: 15, service_type: 'Beard trim',   notes: null,                       status: 'scheduled', created_by: null, created_at: '', updated_at: '', resident: MOCK_RESIDENTS[4] },
]

export const MOCK_BLOCKED: BlockedTime[] = [
  { id: 'bt1', blocked_date: null, day_of_week: 3, start_time: '12:30', end_time: '13:00', label: 'Lunch break', created_at: '' },
]

export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
