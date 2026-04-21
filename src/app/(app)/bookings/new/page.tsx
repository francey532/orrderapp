'use client'

import { Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { BookingForm } from '@/components/bookings/BookingForm'
import { useBookings } from '@/hooks/useBookings'
import { useToast } from '@/components/ui/Toast'
import { PageLoading } from '@/components/ui/LoadingSpinner'

function NewBookingContent() {
  const searchParams = useSearchParams()
  const prefillResident = searchParams.get('resident') ?? undefined
  const router = useRouter()
  const { toast } = useToast()

  const { createBooking } = useBookings()

  async function handleSave(data: Parameters<typeof createBooking>[0]) {
    const result = await createBooking(data)
    if (result.error) return { error: result.error }
    toast('Booking created!')
    router.push('/schedule')
    return {}
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Book appointment</h1>
      </div>
      <div className="card p-5">
        <BookingForm
          prefillResidentId={prefillResident}
          onSave={handleSave}
          onCancel={() => router.back()}
        />
      </div>
    </div>
  )
}

export default function NewBookingPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewBookingContent />
    </Suspense>
  )
}
