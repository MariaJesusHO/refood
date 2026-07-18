import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  HelpCircle,
  MessageSquareWarning,
  Phone,
  Search,
  Undo2,
} from 'lucide-react'
import { useActivity } from '../../store/activity'
import { useSession } from '../../store/session'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'

const faqs = [
  {
    q: '¿Qué contiene una bolsa sorpresa?',
    a: 'Cada bolsa contiene alimentos del día que el restaurante no pudo vender pero están en perfecto estado. El contenido varía según lo disponible al cierre — por eso se llama "sorpresa". La descripción de cada bolsa indica qué suele incluir.',
  },
  {
    q: '¿Puedo cancelar mi reserva?',
    a: 'Las reservas no son cancelables una vez confirmadas, ya que el local ya separó tu bolsa. Si no puedes recogerla, te recomendamos compartirla con alguien cercano para no desperdiciar la comida.',
  },
  {
    q: '¿Cómo recojo mi bolsa?',
    a: 'Al llegar al local, muestra el código QR de tu pedido (disponible en la sección Pedidos). El personal escaneará el código y entregará tu bolsa. El recojo debe hacerse dentro del horario indicado en la bolsa.',
  },
  {
    q: '¿Qué hago si la bolsa no corresponde a lo descrito?',
    a: 'Puedes enviar una queja desde la pantalla de detalle de tu pedido (sección Pedidos) o usar el formulario de abajo. El restaurante responderá en el menor tiempo posible.',
  },
  {
    q: '¿Cómo funciona el pago?',
    a: 'Pagás al reservar con Yape, Plin, tarjeta o Apple Pay. También puedes elegir "Pago al recoger" si prefieres pagar en efectivo directamente en el local.',
  },
  {
    q: '¿Los locales tienen verificación sanitaria?',
    a: 'Todos los socios ReFood operan con RUC activo. Los marcados con el sello DIGESA cuentan con autorización sanitaria vigente del Ministerio de Salud del Perú.',
  },
]

export default function AyudaScreen() {
  const navigate = useNavigate()
  const user = useSession((s) => s.user)
  const addGeneralComplaint = useActivity((s) => s.addGeneralComplaint)

  const [openFaq, setOpenFaq] = useState<string | null>(null)
  const [faqQuery, setFaqQuery] = useState('')
  const filteredFaqs = faqQuery.trim()
    ? faqs.filter(
        (f) =>
          f.q.toLowerCase().includes(faqQuery.toLowerCase()) ||
          f.a.toLowerCase().includes(faqQuery.toLowerCase()),
      )
    : faqs
  const [complaintText, setComplaintText] = useState('')
  const [photoName, setPhotoName] = useState<string | undefined>()
  const [photoPreview, setPhotoPreview] = useState<string | undefined>()
  const [pendingComplaint, setPendingComplaint] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => { if (undoTimer.current) clearTimeout(undoTimer.current) }, [])

  const handleSubmit = () => {
    const text = complaintText.trim()
    if (text.length < 10 || !user) return
    const capturedPhoto = photoName
    setComplaintText('')
    setPhotoName(undefined)
    setPhotoPreview(undefined)
    setConfirmed(false)
    setPendingComplaint(true)
    if (undoTimer.current) clearTimeout(undoTimer.current)
    undoTimer.current = setTimeout(() => {
      addGeneralComplaint(text, user.name, capturedPhoto)
      setPendingComplaint(false)
      setConfirmed(true)
    }, 5000)
  }

  const undoComplaint = () => {
    if (undoTimer.current) clearTimeout(undoTimer.current)
    setPendingComplaint(false)
  }

  return (
    <div>
      <div className="flex items-center gap-2 border-b border-neutral-100 px-5 py-4">
        <button
          type="button"
          aria-label="Volver"
          onClick={() => navigate(-1)}
          className="rounded-full p-1.5 text-neutral-500 active:bg-neutral-100"
        >
          <ChevronLeft size={22} />
        </button>
        <h1 className="font-display text-lg font-extrabold text-neutral-900">
          Ayuda y soporte
        </h1>
      </div>

      <div className="space-y-5 p-5">
        {/* FAQ */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <HelpCircle size={16} className="text-brand-600" />
            <h2 className="font-display font-extrabold text-neutral-800">
              Preguntas frecuentes
            </h2>
          </div>
          <div className="relative mb-3">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              placeholder="Buscar en las preguntas..."
              value={faqQuery}
              onChange={(e) => { setFaqQuery(e.target.value); setOpenFaq(null) }}
              className="h-10 w-full rounded-2xl border border-neutral-200 bg-white pl-9 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <div className="overflow-hidden rounded-3xl ring-1 ring-neutral-900/5">
            {filteredFaqs.length === 0 && (
              <p className="bg-white px-4 py-6 text-center text-sm text-neutral-400">
                No hay resultados para "{faqQuery}"
              </p>
            )}
            {filteredFaqs.map((faq, i) => (
              <div key={faq.q} className={i > 0 ? 'border-t border-neutral-100' : ''}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === faq.q ? null : faq.q)}
                  className="flex w-full items-center justify-between gap-3 bg-white px-4 py-3.5 text-left"
                >
                  <span className="text-sm font-semibold text-neutral-800">
                    {faq.q}
                  </span>
                  {openFaq === faq.q ? (
                    <ChevronDown size={16} className="shrink-0 text-brand-600" />
                  ) : (
                    <ChevronRight size={16} className="shrink-0 text-neutral-400" />
                  )}
                </button>
                {openFaq === faq.q && (
                  <div className="bg-neutral-50 px-4 pb-4 pt-1">
                    <p className="text-sm leading-relaxed text-neutral-600">
                      {faq.a}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Queja general */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <MessageSquareWarning size={16} className="text-red-500" />
            <h2 className="font-display font-extrabold text-neutral-800">
              Enviar una queja
            </h2>
          </div>
          <Card>
            {confirmed ? (
              <div className="flex flex-col items-center gap-3 py-4 text-center">
                <CheckCircle2 size={36} className="text-brand-600" />
                <div>
                  <p className="font-display font-extrabold text-neutral-800">
                    Queja confirmada
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    Nuestro equipo la revisará y responderá pronto. Gracias por
                    ayudarnos a mejorar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmed(false)}
                  className="text-sm text-brand-600 underline"
                >
                  Enviar otra queja
                </button>
              </div>
            ) : pendingComplaint ? (
              <div className="flex flex-col items-center gap-3 py-4 text-center">
                <CheckCircle2 size={36} className="text-brand-600" />
                <div>
                  <p className="font-display font-extrabold text-neutral-800">
                    Queja recibida
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    Se enviará en unos segundos. Puedes deshacer si fue un error.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={undoComplaint}
                  className="flex items-center gap-1.5 text-sm font-semibold text-neutral-500 underline-offset-2 hover:underline"
                >
                  <Undo2 size={14} /> Deshacer envío
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-neutral-500">
                  ¿Tuviste algún problema con un pedido o con el servicio? Cuéntanos
                  y lo atenderemos a la brevedad.
                </p>
                <textarea
                  value={complaintText}
                  onChange={(e) => setComplaintText(e.target.value)}
                  placeholder="Describe tu problema con el mayor detalle posible..."
                  rows={4}
                  className="w-full resize-none rounded-2xl border border-neutral-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                />
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setPhotoName(file.name)
                      setPhotoPreview(URL.createObjectURL(file))
                    }
                  }}
                />
                {photoPreview ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={photoPreview}
                      alt="Foto adjunta"
                      className="h-16 w-16 rounded-2xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs text-neutral-500">{photoName}</p>
                      <button
                        type="button"
                        onClick={() => { setPhotoName(undefined); setPhotoPreview(undefined) }}
                        className="text-xs font-semibold text-red-500 underline-offset-2 hover:underline"
                      >
                        Quitar foto
                      </button>
                    </div>
                  </div>
                ) : (
                  <Button variant="outline" fullWidth onClick={() => fileRef.current?.click()}>
                    <Camera size={18} /> Adjuntar foto (opcional)
                  </Button>
                )}
                <Button
                  fullWidth
                  disabled={complaintText.trim().length < 10}
                  onClick={handleSubmit}
                >
                  Enviar queja
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Contacto */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Phone size={16} className="text-brand-600" />
            <h2 className="font-display font-extrabold text-neutral-800">
              Contacto directo
            </h2>
          </div>
          <Card className="space-y-2 text-sm text-neutral-600">
            <p>
              <span className="font-semibold text-neutral-800">WhatsApp: </span>
              +51 1 700 0000
            </p>
            <p>
              <span className="font-semibold text-neutral-800">Correo: </span>
              soporte@refood.pe
            </p>
            <p className="text-xs text-neutral-400">
              Atención de lunes a domingo, 8 a. m. – 9 p. m.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
