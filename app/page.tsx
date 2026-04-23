import { Header } from '@/components/header'
import { HeroSection } from '@/components/hero-section'
import { ServicesSection } from '@/components/services-section'
import { BookingForm } from '@/components/booking-form'
import { InfoSection } from '@/components/info-section'
import { Footer } from '@/components/footer'

export default function Home() {
  return (
    <main id="inicio" className="min-h-screen">
      <Header />
      <HeroSection />
      <ServicesSection />
      <BookingForm />
      <InfoSection />
      <Footer />
    </main>
  )
}
