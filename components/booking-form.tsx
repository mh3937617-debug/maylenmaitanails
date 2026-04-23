'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar as CalendarIcon, Clock, User, Mail, Phone, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useInView } from 'react-intersection-observer'

const SERVICES = [
  { value: 'manicura', label: 'Manicura' },
  { value: 'belleza-de-pies', label: 'Belleza de pies' },
  { value: 'semipermanentes', label: 'Semipermanentes' },
]

export function BookingForm() {
  const { ref, inView } = useInView({ threshold: 0.1, triggerOnce: true })

  const [clientName, setClientName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [service, setService] = useState('')
  const [date, setDate] = useState<Date>()
  const [time, setTime] = useState('')
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [calendarOpen, setCalendarOpen] = useState(false)

  // Fetch available slots when date changes
  useEffect(() => {
    if (!date) {
      setAvailableSlots([])
      setTime('')
      return
    }

    const fetchSlots = async () => {
      setLoadingSlots(true)
      setTime('')
      try {
        const formattedDate = format(date, 'yyyy-MM-dd')
        const res = await fetch(`/api/availability?date=${formattedDate}`)
        const data = await res.json()
        if (res.ok) {
          setAvailableSlots(data.availableSlots ?? [])
        }
      } catch (err) {
        console.error('Error fetching slots:', err)
      } finally {
        setLoadingSlots(false)
      }
    }

    fetchSlots()
  }, [date])

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!clientName.trim()) newErrors.clientName = 'El nombre es obligatorio'
    if (!email.trim()) newErrors.email = 'El email es obligatorio'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Email inválido'
    if (!phone.trim()) newErrors.phone = 'El teléfono es obligatorio'
    if (!service) newErrors.service = 'Seleccioná un servicio'
    if (!date) newErrors.date = 'Seleccioná una fecha'
    if (!time) newErrors.time = 'Seleccioná un horario'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: clientName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          service,
          date: format(date!, 'yyyy-MM-dd'),
          time,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 409) {
          toast.error(data.error || 'Horario no disponible')
        } else {
          toast.error(data.error || 'Error al crear la reserva')
        }
        setSubmitting(false)
        return
      }

      setSuccess(true)
      toast.success('¡Reserva creada con éxito!')
    } catch (err) {
      console.error('Submit error:', err)
      toast.error('Error al crear la reserva')
      setSubmitting(false)
    }
  }

  const today = new Date()
  const maxDate = new Date()
  maxDate.setMonth(maxDate.getMonth() + 2)

  if (success) {
    return (
      <section id="reservar" className="py-24 bg-neutral-950" ref={ref}>
        <div className="max-w-xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="p-10 rounded-2xl bg-neutral-900 border border-amber-500/20"
          >
            <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-amber-400" />
            </div>
            <h3 className="font-display text-2xl font-bold text-white mb-3">
              ¡Reserva Confirmada!
            </h3>
            <p className="text-neutral-400 mb-2">
              Gracias, <span className="text-amber-300">{clientName}</span>. Tu turno ha sido reservado.
            </p>
            <p className="text-neutral-500 text-sm mb-8">
              {date && format(date, 'EEEE d \'de\' MMMM', { locale: es })} — {time} hs
            </p>
            <Button
              onClick={() => {
                setSuccess(false)
                setClientName('')
                setEmail('')
                setPhone('')
                setService('')
                setDate(undefined)
                setTime('')
                setErrors({})
              }}
              className="bg-amber-500 hover:bg-amber-400 text-black font-semibold"
            >
              Hacer otra reserva
            </Button>
          </motion.div>
        </div>
      </section>
    )
  }

  return (
    <section id="reservar" className="py-24 bg-neutral-950" ref={ref}>
      <div className="max-w-2xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4 gold-underline inline-block">
            Reservar Turno
          </h2>
          <p className="text-neutral-400 mt-6 max-w-lg mx-auto">
            Completá tus datos y elegí el servicio que más te guste. Los turnos tienen una duración de 2 horas.
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
          onSubmit={handleSubmit}
          className="p-8 rounded-2xl bg-neutral-900/50 border border-neutral-800"
        >
          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm text-neutral-400 mb-2">Nombre completo</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full pl-10 pr-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
                />
              </div>
              {errors.clientName && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.clientName}
                </p>
              )}
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-neutral-400 mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    className="w-full pl-10 pr-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
                  />
                </div>
                {errors.email && (
                  <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.email}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm text-neutral-400 mb-2">Teléfono</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="11 XXXX-XXXX"
                    className="w-full pl-10 pr-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
                  />
                </div>
                {errors.phone && (
                  <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Service */}
            <div>
              <label className="block text-sm text-neutral-400 mb-2">Servicio</label>
              <div className="grid grid-cols-3 gap-3">
                {SERVICES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setService(s.value)}
                    className={`py-3 px-2 rounded-lg border text-sm font-medium transition-all duration-200 ${
                      service === s.value
                        ? 'bg-amber-500/10 border-amber-500/50 text-amber-300'
                        : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:border-neutral-600'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              {errors.service && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.service}
                </p>
              )}
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm text-neutral-400 mb-2">Fecha</label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={`w-full pl-10 pr-4 py-3 bg-neutral-800 border rounded-lg text-left flex items-center gap-2 transition-all ${
                      date
                        ? 'text-white border-neutral-700'
                        : 'text-neutral-500 border-neutral-700'
                    } focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30`}
                  >
                    <CalendarIcon className="absolute left-3 w-4 h-4 text-neutral-500" />
                    {date
                      ? format(date, 'EEEE d \'de\' MMMM, yyyy', { locale: es })
                      : 'Seleccioná una fecha'}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-neutral-900 border-neutral-700" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => {
                      setDate(d)
                      setCalendarOpen(false)
                    }}
                    fromDate={today}
                    toDate={maxDate}
                    locale={es}
                    className="rounded-md border-0"
                  />
                </PopoverContent>
              </Popover>
              {errors.date && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.date}
                </p>
              )}
            </div>

            {/* Time Slots */}
            <AnimatePresence>
              {date && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <label className="block text-sm text-neutral-400 mb-2">
                    Horario disponible
                  </label>
                  {loadingSlots ? (
                    <div className="flex items-center gap-2 py-3 text-neutral-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Cargando horarios...</span>
                    </div>
                  ) : availableSlots.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {availableSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTime(slot)}
                          className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition-all duration-200 ${
                            time === slot
                              ? 'bg-amber-500/10 border-amber-500/50 text-amber-300'
                              : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:border-neutral-600'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="py-4 text-center text-neutral-500 text-sm bg-neutral-800/50 rounded-lg border border-dashed border-neutral-700">
                      No hay horarios disponibles para esta fecha.
                    </div>
                  )}
                  {errors.time && (
                    <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.time}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit */}
            <div className="pt-4">
              <Button
                type="submit"
                disabled={submitting}
                className="w-full py-6 bg-amber-500 hover:bg-amber-400 text-black font-semibold text-base rounded-xl transition-all duration-300 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Procesando...
                  </span>
                ) : (
                  'Confirmar Reserva'
                )}
              </Button>
            </div>
          </div>
        </motion.form>
      </div>
    </section>
  )
}
