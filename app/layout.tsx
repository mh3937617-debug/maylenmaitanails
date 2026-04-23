import { DM_Sans, Playfair_Display } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'

export const dynamic = 'force-dynamic'

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  title: 'Maylen Maita — Salón de Manicura',
  description: 'Reserva tu turno en Maylen Maita, salón de manicura y belleza de pies en Lanús Este. Servicios de manicura, belleza de pies y semipermanentes.',
  keywords: ['manicura', 'belleza de pies', 'semipermanentes', 'salón', 'Lanús Este', 'reserva turno'],
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    title: 'Maylen Maita — Salón de Manicura',
    description: 'Reserva tu turno en Maylen Maita, salón de manicura y belleza de pies.',
    images: ['/og-image.png'],
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script src="https://apps.abacus.ai/chatllm/appllm-lib.js"></script>
      </head>
      <body className={`${dmSans.variable} ${playfair.variable} font-sans antialiased`}>
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
