import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock, MapPin, Mic, SendHorizontal, Sparkles } from 'lucide-react'
import { useCatalog } from '../../lib/catalog'
import { refiReply, refiSuggestions, type RefiItem } from '../../lib/refi'
import { formatDistance } from '../../lib/geo'
import { formatWindow } from '../../lib/pickup'
import { useUserLocation } from '../../lib/useUserLocation'
import { useActivity } from '../../store/activity'
import { usePrefs } from '../../store/prefs'
import { useSession } from '../../store/session'
import ScreenHeader from '../../components/ui/ScreenHeader'

interface Message {
  id: number
  from: 'user' | 'refi'
  text: string
  items?: RefiItem[]
  typing?: boolean
}

/** Tipos mínimos de la Web Speech API (no incluidos en lib.dom) */
interface SpeechResultEvent {
  results: { 0: { 0: { transcript: string } } }
}
interface Recognizer {
  lang: string
  interimResults: boolean
  onresult: ((e: SpeechResultEvent) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start: () => void
  stop: () => void
}

/** Reconocimiento de voz del navegador (es-PE), si está disponible. */
function getSpeechRecognition(): (new () => Recognizer) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => Recognizer
    webkitSpeechRecognition?: new () => Recognizer
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

let nextId = 1

export default function RefiScreen() {
  const user = useSession((s) => s.user)
  const prefs = usePrefs()
  const orders = useActivity((s) => s.orders)
  const catalog = useCatalog()
  const location = useUserLocation()
  const navigate = useNavigate()

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      from: 'refi',
      text: `¡Hola, ${user?.name.split(' ')[0] ?? 'hola'}! Soy Refi 🌱, tu asistente de rescate. Pregúntame qué comer, por precios, por tu impacto o cómo funciona la app. También puedes hablarme con el micrófono.`,
    },
  ])
  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<Recognizer | null>(null)
  const speechAvailable = getSpeechRecognition() !== null

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = (raw: string) => {
    const text = raw.trim()
    if (!text) return
    setInput('')
    const userMsg: Message = { id: nextId++, from: 'user', text }
    const typingMsg: Message = { id: nextId++, from: 'refi', text: '', typing: true }
    setMessages((m) => [...m, userMsg, typingMsg])

    setTimeout(() => {
      const reply = refiReply(text, {
        catalog,
        orders,
        prefs,
        location,
        userName: user?.name.split(' ')[0] ?? '',
      })
      setMessages((m) =>
        m.map((msg) =>
          msg.id === typingMsg.id
            ? { ...msg, typing: false, text: reply.text, items: reply.items }
            : msg,
        ),
      )
    }, 700)
  }

  const toggleVoice = () => {
    const SR = getSpeechRecognition()
    if (!SR) return
    if (listening) {
      recognitionRef.current?.stop()
      return
    }
    const rec = new SR()
    recognitionRef.current = rec
    rec.lang = 'es-PE'
    rec.interimResults = false
    rec.onresult = (e) => {
      send(e.results[0][0].transcript)
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    setListening(true)
    rec.start()
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader
        title="Refi"
        back
        action={
          <span className="flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">
            <Sparkles size={11} /> Asistente IA
          </span>
        }
      />

      {/* Conversación */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={msg.from === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div
              className={`max-w-[85%] rounded-3xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.from === 'user'
                  ? 'rounded-br-lg bg-brand-600 text-white'
                  : 'rounded-bl-lg bg-white text-neutral-700 shadow-sm ring-1 ring-neutral-900/5'
              }`}
            >
              {msg.typing ? (
                <span className="flex gap-1 py-1">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                      className="h-1.5 w-1.5 rounded-full bg-neutral-400"
                    />
                  ))}
                </span>
              ) : (
                <>
                  {msg.text}
                  {msg.items && (
                    <div className="mt-2 space-y-2">
                      {msg.items.map(({ bag, restaurant, distanceKm }) => (
                        <button
                          key={bag.id}
                          type="button"
                          onClick={() => navigate(`/restaurante/${restaurant.id}`)}
                          className="flex w-full items-center gap-2.5 rounded-2xl bg-neutral-50 p-2 text-left ring-1 ring-neutral-900/5"
                        >
                          <img
                            src={bag.image}
                            alt={bag.title}
                            className="h-12 w-12 shrink-0 rounded-xl object-cover"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-bold text-neutral-800">
                              {restaurant.name} · {bag.title}
                            </span>
                            <span className="mt-0.5 flex items-center gap-2 text-[11px] text-neutral-500">
                              <span className="flex items-center gap-0.5">
                                <MapPin size={10} /> {formatDistance(distanceKm)}
                              </span>
                              <span className="flex items-center gap-0.5">
                                <Clock size={10} /> {formatWindow(bag)}
                              </span>
                            </span>
                          </span>
                          <span className="shrink-0 font-display text-sm font-extrabold text-brand-700">
                            S/ {bag.price.toFixed(2)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Sugerencias */}
      <div className="flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {refiSuggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => send(s)}
            className="shrink-0 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Entrada */}
      <div className="flex items-center gap-2 border-t border-neutral-100 bg-white p-3 pb-[max(env(safe-area-inset-bottom),12px)]">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(input)}
          placeholder={listening ? 'Escuchando...' : 'Pregúntale a Refi...'}
          className="h-11 min-w-0 flex-1 rounded-full border border-neutral-200 bg-neutral-50 px-4 text-sm outline-none focus:border-brand-500"
        />
        {speechAvailable && (
          <motion.button
            type="button"
            onClick={toggleVoice}
            aria-label="Hablar con Refi"
            animate={listening ? { scale: [1, 1.15, 1] } : {}}
            transition={listening ? { repeat: Infinity, duration: 1 } : {}}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              listening ? 'bg-red-500 text-white' : 'bg-neutral-100 text-neutral-600'
            }`}
          >
            <Mic size={19} />
          </motion.button>
        )}
        <button
          type="button"
          onClick={() => send(input)}
          disabled={!input.trim()}
          aria-label="Enviar"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white disabled:opacity-30"
        >
          <SendHorizontal size={18} />
        </button>
      </div>
    </div>
  )
}
