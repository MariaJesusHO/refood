import { useSession } from '../../store/session'

export default function HomeScreen() {
  const user = useSession((s) => s.user)
  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="text-5xl">🥗</span>
      <h1 className="font-display text-2xl font-extrabold text-brand-700">
        ¡Hola, {user?.name.split(' ')[0]}!
      </h1>
      <p className="text-sm text-neutral-500">
        Explorar — en construcción (Paso 6)
      </p>
    </div>
  )
}
