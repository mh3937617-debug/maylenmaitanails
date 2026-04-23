'use client'

import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Clock } from 'lucide-react'
import { useInView } from 'react-intersection-observer'

const infoItems = [
  {
    icon: MapPin,
    label: 'Dirección',
    value: 'Anatole France 1954',
    subvalue: 'Lanús Este, Buenos Aires',
  },
  {
    icon: Phone,
    label: 'Teléfono',
    value: '11 5134-7095',
    href: 'tel:1151347095',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'mh3937617@gmai.com',
    href: 'mailto:mh3937617@gmai.com',
  },
  {
    icon: Clock,
    label: 'Horarios',
    value: 'Lunes a Sábado',
    subvalue: '8:00 — 20:00 hs',
  },
]

export function InfoSection() {
  const { ref, inView } = useInView({ threshold: 0.2, triggerOnce: true })

  return (
    <section id="contacto" className="py-24 bg-neutral-950" ref={ref}>
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4 gold-underline inline-block">
            Contacto
          </h2>
          <p className="text-neutral-400 mt-6 max-w-lg mx-auto">
            Conocé nuestra ubicación y contactanos para cualquier consulta.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {infoItems.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group p-6 rounded-xl bg-neutral-900/50 border border-neutral-800 hover:border-amber-500/30 transition-all duration-300 elegant-card"
            >
              <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center mb-4 group-hover:bg-amber-500/20 transition-colors">
                <item.icon className="w-5 h-5 text-amber-400" />
              </div>
              <p className="text-xs text-amber-400/80 uppercase tracking-wider mb-1">{item.label}</p>
              {item.href ? (
                <a
                  href={item.href}
                  className="text-white font-medium hover:text-amber-300 transition-colors"
                >
                  {item.value}
                </a>
              ) : (
                <p className="text-white font-medium">{item.value}</p>
              )}
              {item.subvalue && (
                <p className="text-neutral-500 text-sm mt-1">{item.subvalue}</p>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
