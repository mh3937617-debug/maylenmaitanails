import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

const SERVICE_DURATIONS: Record<string, number> = {
  'manicura': 120,
  'belleza-de-pies': 120,
  'semipermanentes': 120,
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

    const bookings = await prisma.booking.findMany({
      where: {
        date: new Date(date + 'T00:00:00.000Z'),
        status: 'confirmed',
      },
      orderBy: { time: 'asc' },
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientName, email, phone, service, date, time } = body

    if (!clientName || !email || !phone || !service || !date || !time) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    const bookingDate = new Date(date + 'T00:00:00.000Z')
    const duration = SERVICE_DURATIONS[service] ?? 120

    // Check for conflicts
    const [hourStr, minuteStr] = time.split(':')
    const newStartMin = parseInt(hourStr) * 60 + parseInt(minuteStr)
    const newEndMin = newStartMin + duration

    const existingBookings = await prisma.booking.findMany({
      where: {
        date: bookingDate,
        status: 'confirmed',
      },
    })

    const hasConflict = existingBookings.some((booking: any) => {
      const [eh, em] = booking.time.split(':')
      const existingStartMin = parseInt(eh) * 60 + parseInt(em)
      const existingEndMin = existingStartMin + (booking.duration ?? 120)
      return newStartMin < existingEndMin && newEndMin > existingStartMin
    })

    if (hasConflict) {
      return NextResponse.json(
        { error: 'El horario seleccionado ya no está disponible. Por favor, elija otro.' },
        { status: 409 }
      )
    }

    const booking = await prisma.booking.create({
      data: {
        clientName,
        email,
        phone,
        service,
        date: bookingDate,
        time,
        duration,
      },
    })

    // Send notification email
    try {
      const appUrl = process.env.NEXTAUTH_URL || ''
      const appName = appUrl ? new URL(appUrl).hostname.split('.')[0] : 'Maylen_Maita'

      const serviceLabels: Record<string, string> = {
        'manicura': 'Manicura',
        'belleza-de-pies': 'Belleza de pies',
        'semipermanentes': 'Semipermanentes',
      }

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
          <div style="background: #1a1a1a; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="color: #D4AF37; margin: 0; font-size: 24px;">Nueva Reserva</h1>
            <p style="color: #fff; margin: 8px 0 0 0; font-size: 14px;">Maylen Maita — Salón de Manicura</p>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 12px 12px;">
            <p style="margin: 0 0 16px 0; color: #333;">Hola, tienes una <strong style="color: #D4AF37;">nueva reserva</strong> en tu salón.</p>
            <table style="width: 100%; background: #fff; border-radius: 8px; padding: 20px; border-collapse: separate;">
              <tr>
                <td style="padding: 8px 0; color: #888; font-size: 13px; width: 120px;">Cliente</td>
                <td style="padding: 8px 0; color: #1a1a1a; font-weight: 600;">${clientName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #888; font-size: 13px;">Email</td>
                <td style="padding: 8px 0; color: #1a1a1a;"><a href="mailto:${email}" style="color: #D4AF37; text-decoration: none;">${email}</a></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #888; font-size: 13px;">Teléfono</td>
                <td style="padding: 8px 0; color: #1a1a1a;">${phone}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #888; font-size: 13px;">Servicio</td>
                <td style="padding: 8px 0; color: #1a1a1a; font-weight: 600;">${serviceLabels[service] ?? service}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #888; font-size: 13px;">Fecha</td>
                <td style="padding: 8px 0; color: #1a1a1a;">${date}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #888; font-size: 13px;">Hora</td>
                <td style="padding: 8px 0; color: #1a1a1a; font-weight: 600;">${time} hs</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #888; font-size: 13px;">Duración</td>
                <td style="padding: 8px 0; color: #1a1a1a;">${duration} minutos</td>
              </tr>
            </table>
            <p style="margin: 24px 0 0 0; color: #666; font-size: 12px;">Reserva realizada el ${new Date().toLocaleString('es-AR')}</p>
          </div>
        </div>
      `

      await fetch('https://apps.abacus.ai/api/sendNotificationEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deployment_token: process.env.ABACUSAI_API_KEY,
          app_id: process.env.WEB_APP_ID,
          notification_id: process.env.NOTIF_ID_NUEVA_RESERVA,
          subject: `Nueva Reserva — ${clientName} — ${serviceLabels[service] ?? service}`,
          body: htmlBody,
          is_html: true,
          recipient_email: 'mh3937617@gmai.com',
          sender_email: `noreply@${new URL(appUrl).hostname}`,
          sender_alias: appName,
        }),
      })
    } catch (emailError) {
      console.error('Error sending notification email:', emailError)
    }

    return NextResponse.json({ booking, message: 'Reserva creada exitosamente' })
  } catch (error) {
    console.error('Error creating booking:', error)
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    )
  }
}
