import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

const OPEN_HOUR = 8
const CLOSE_HOUR = 20
const SLOT_MINUTES = 120

function generateTimeSlots(): string[] {
  const slots: string[] = []
  for (let h = OPEN_HOUR; h < CLOSE_HOUR; h += 2) {
    slots.push(`${String(h).padStart(2, '0')}:00`)
  }
  return slots
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')

    if (!date) {
      return NextResponse.json(
        { error: 'Date parameter is required' },
        { status: 400 }
      )
    }

    const bookingDate = new Date(date + 'T00:00:00.000Z')
    const allSlots = generateTimeSlots()

    const existingBookings = await prisma.booking.findMany({
      where: {
        date: bookingDate,
        status: 'confirmed',
      },
    })

    const occupiedRanges: { start: number; end: number }[] = existingBookings.map((b: any) => {
      const [h, m] = b.time.split(':')
      const start = parseInt(h) * 60 + parseInt(m)
      return { start, end: start + (b.duration ?? SLOT_MINUTES) }
    })

    const availableSlots = allSlots.filter((slot) => {
      const [h, m] = slot.split(':')
      const slotStart = parseInt(h) * 60 + parseInt(m)
      const slotEnd = slotStart + SLOT_MINUTES
      return !occupiedRanges.some(
        (range) => slotStart < range.end && slotEnd > range.start
      )
    })

    return NextResponse.json({ availableSlots, date })
  } catch (error) {
    console.error('Error fetching availability:', error)
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    )
  }
}
