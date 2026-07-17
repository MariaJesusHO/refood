import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Apple, Leaf, Mail, Smartphone, User } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { useSession, type AuthMethod } from '../../store/session'

type Mode = 'login' | 'register'
type Channel = 'email' | 'phone'

export default function AuthScreen() {
  const signIn = useSession((s) => s.signIn)
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('register')
  const [channel, setChannel] = useState<Channel>('email')
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [recoveryNote, setRecoveryNote] = useState(false)

  const enter = (user: { name: string; contact: string; method: AuthMethod }) => {
    // El onboarding solo aparece al crear cuenta, no al iniciar sesión
    signIn(user, { isRegister: mode === 'register' })
    navigate('/', { replace: true })
  }

  const submit = () => {
    if (mode === 'register' && name.trim().length < 2) {
      setError('Ingresa tu nombre')
      return
    }
    if (contact.trim().length < 6) {
      setError(
        channel === 'email'
          ? 'Ingresa un correo válido'
          : 'Ingresa un número válido',
      )
      return
    }
    if (password.trim().length < 4) {
      setError('Ingresa tu contraseña')
      return
    }
    setError('')
    // En login no pedimos nombre: lo simulamos a partir del correo/teléfono
    const guessedName =
      channel === 'email'
        ? contact.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
        : 'Usuaria ReFood'
    enter({
      name: mode === 'register' ? name.trim() : guessedName,
      contact: contact.trim(),
      method: channel,
    })
  }

  return (
    <div className="flex min-h-full flex-col">
      {/* Hero */}
      <div className="bg-gradient-to-b from-brand-600 to-brand-700 px-6 pb-10 pt-14 text-center text-white">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-white/15"
        >
          <Leaf size={34} />
        </motion.div>
        <h1 className="font-display text-3xl font-extrabold">ReFood</h1>
        <p className="mt-1 text-sm text-brand-100">
          Rescata comida deliciosa. Ahorra. Cuida el planeta.
        </p>
        <p className="mt-2 text-xs text-brand-100/90">
          Crea tu cuenta para reservar bolsas sorpresa cerca de ti.
        </p>
      </div>

      {/* Form card */}
      <div className="-mt-5 flex-1 rounded-t-3xl bg-cream px-6 pb-10 pt-6">
        {/* Mode toggle */}
        <div className="mb-5 flex rounded-2xl bg-neutral-100 p-1">
          {(
            [
              ['register', 'Crear cuenta'],
              ['login', 'Iniciar sesión'],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m)
                setError('')
              }}
              className={`flex-1 rounded-xl py-2 text-sm font-semibold transition-colors ${
                mode === m ? 'bg-white text-brand-700 shadow-sm' : 'text-neutral-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {mode === 'register' && (
            <Input
              label="Nombre"
              placeholder="¿Cómo te llamas?"
              icon={<User size={18} />}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}

          {/* Email / phone selector */}
          <div className="flex gap-2">
            {(
              [
                ['email', 'Correo', Mail],
                ['phone', 'Teléfono', Smartphone],
              ] as const
            ).map(([c, label, Icon]) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setChannel(c)
                  setContact('')
                }}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-sm font-semibold transition-colors ${
                  channel === c
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-neutral-200 bg-white text-neutral-500'
                }`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>

          <Input
            label={channel === 'email' ? 'Correo' : 'Teléfono'}
            type={channel === 'email' ? 'email' : 'tel'}
            inputMode={channel === 'email' ? 'email' : 'tel'}
            placeholder={
              channel === 'email' ? 'hola@correo.com' : '+51 999 999 999'
            }
            icon={channel === 'email' ? <Mail size={18} /> : <Smartphone size={18} />}
            value={contact}
            onChange={(e) => setContact(e.target.value)}
          />
          <Input
            label="Contraseña"
            type="password"
            placeholder="Mínimo 4 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error || undefined}
          />

          {mode === 'login' && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => setRecoveryNote((v) => !v)}
                className="text-xs font-semibold text-brand-700 underline-offset-2 hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </button>
              {recoveryNote && (
                <p className="mt-1 text-left text-xs text-neutral-500" role="status">
                  En esta demo académica la recuperación de contraseña no está
                  disponible: puedes ingresar con cualquier contraseña.
                </p>
              )}
            </div>
          )}

          <Button fullWidth size="lg" onClick={submit}>
            {mode === 'register' ? 'Crear cuenta' : 'Ingresar'}
          </Button>
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-neutral-500">
          <span className="h-px flex-1 bg-neutral-200" />
          o continúa con
          <span className="h-px flex-1 bg-neutral-200" />
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            fullWidth
            onClick={() =>
              enter({ name: 'María Jesús', contact: 'cuenta de Google', method: 'google' })
            }
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.6 2.8c2.2-2 3.8-5 3.8-8.5z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.6-2.9c-1 .7-2.4 1.2-4.3 1.2-3.3 0-6.1-2.2-7.1-5.2l-3.7 2.9C3.2 21.2 7.3 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M4.9 14.2c-.3-.7-.4-1.4-.4-2.2s.2-1.5.4-2.2L1.2 6.9C.4 8.4 0 10.2 0 12s.4 3.6 1.2 5.1l3.7-2.9z"
              />
              <path
                fill="#EA4335"
                d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.2-3.1C17.9 1.1 15.2 0 12 0 7.3 0 3.2 2.8 1.2 6.9l3.7 2.9c1-3 3.8-5.1 7.1-5.1z"
              />
            </svg>
            Google
          </Button>
          <Button
            variant="outline"
            fullWidth
            onClick={() =>
              enter({ name: 'María Jesús', contact: 'cuenta de Apple', method: 'apple' })
            }
          >
            <Apple size={18} /> Apple
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-neutral-600">
          ¿Representas a un negocio?{' '}
          <Link
            to="/negocios"
            className="font-semibold text-brand-700 underline-offset-2 hover:underline"
          >
            Accede al portal de negocios
          </Link>
        </p>

        <p className="mt-4 text-center text-xs leading-relaxed text-neutral-500">
          Prototipo académico: el registro es simulado y no se envía
          información a ningún servidor.
        </p>
      </div>
    </div>
  )
}
