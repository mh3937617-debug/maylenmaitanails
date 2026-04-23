'use client'

import { motion } from 'framer-motion'
import { Hand, Footprints, Gem } from 'lucide-react'
import { useInView } from 'react-intersection-observer'

const services = [
  {
    icon: Hand,
    title: 'Manicura',
    description:
      'Tratamiento completo para el cuidado de tus manos. Incluye limpieza, corte y limado de uñas, tratamiento de cutículas, hidratación profunda y esmaltado clásico con los mejores productos del mercado.',
    duration: '2 horas',
  },
  {
    icon: Footprints,
    title: 'Belleza de Pies',
    description:
      'Relajación y embellecimiento para tus pies. Incluye baño terapéutico, exfoliación, limado de uñas, tratamiento de cutículas, hidratación intensiva y esmaltado de uñas.',
    duration: '2 horas',
  },
  {
    icon: Gem,
    title: 'Semipermanentes',
    description:
      'Uñas impecables por semanas. Aplicación de esmalte semipermanente de alta calidad con acabado brillante y duradero. Ideal para quienes buscan un look perfecto sin preocupaciones diarias.',
    duration: '2 horas',
  },
]

export function ServicesSection() {
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true })

  return (
    <section id="servicios" className="py-24 bg-white" ref={ref}>
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-neutral-900 mb-4 gold-underline inline-block">
            Nuestros Servicios
          </h2>
          <p className="text-neutral-500 mt-6 max-w-lg mx-auto">
            Tres servicios pensados para el cuidado integral de manos y pies, con productos de primera calidad.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 40 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="group relative p-8 rounded-2xl bg-neutral-50 border border-neutral-100 hover:border-amber-300/50 transition-all duration-300 elegant-card"
            >
              <div className="w-14 h-14 rounded-xl bg-neutral-900 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <service.icon className="w-6 h-6 text-amber-400" />
              </div>
              <h3 className="font-display text-xl font-bold text-neutral-900 mb-3">
                {service.title}
              </h3>
              <p className="text-neutral-600 text-sm leading-relaxed mb-6">
                {service.description}
              </p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="text-xs text-neutral-500 uppercase tracking-wider">
                  Duración: {service.duration}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
