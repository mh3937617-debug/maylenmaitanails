export function Footer() {
  return (
    <footer className="py-8 bg-neutral-950 border-t border-neutral-900">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <p className="font-display text-lg gold-gradient-text font-semibold mb-2">
          Maylen Maita
        </p>
        <p className="text-neutral-600 text-sm">
          Salón de manicura y belleza de pies — Lanús Este, Buenos Aires
        </p>
        <p className="text-neutral-700 text-xs mt-4">
          © {new Date().getFullYear()} Maylen Maita. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}
