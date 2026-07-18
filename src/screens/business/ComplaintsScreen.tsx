import { useState } from 'react'
import { Camera, CheckCircle2, MessageSquareWarning } from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import { mockComplaints } from '../../data/complaints'
import { useCatalog } from '../../lib/catalog'
import { useActivity } from '../../store/activity'
import { useBusiness } from '../../store/business'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'

interface InboxItem {
  id: string
  restaurantName: string
  userName: string
  orderCode: string
  date: string
  text: string
  photoName?: string
  reply?: string
  /** ID del pedido real de la sesión (para responder al usuario de la app) */
  sessionOrderId?: string
  urgent: boolean
}

export default function ComplaintsScreen() {
  const account = useBusiness((s) => s.account)!
  const mockReplies = useBusiness((s) => s.mockReplies)
  const replyMockComplaint = useBusiness((s) => s.replyMockComplaint)
  const orders = useActivity((s) => s.orders)
  const generalComplaints = useActivity((s) => s.generalComplaints)
  const respondComplaint = useActivity((s) => s.respondComplaint)
  const catalog = useCatalog()
  const branches = restaurants.filter((r) => r.group === account)
  const branchIds = new Set(branches.map((r) => r.id))

  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const sessionItems: InboxItem[] = orders
    .filter((o) => branchIds.has(o.restaurantId) && o.complaint)
    .map((o) => {
      const r = restaurants.find((x) => x.id === o.restaurantId)!
      const bag = catalog.find((b) => b.id === o.bagId)
      return {
        id: `session-${o.id}`,
        restaurantName: `${r.name} · ${r.branch}`,
        userName: `Cliente de la app (${bag?.title ?? 'bolsa'})`,
        orderCode: o.id,
        date: o.complaint!.date.slice(0, 10),
        text: o.complaint!.text,
        photoName: o.complaint!.photoName,
        reply: o.complaintReply?.text,
        sessionOrderId: o.id,
        urgent: !o.complaintReply,
      }
    })

  const generalItems: InboxItem[] = generalComplaints.map((c) => ({
    id: c.id,
    restaurantName: 'Queja general (sin pedido)',
    userName: c.userName,
    orderCode: '—',
    date: c.date.slice(0, 10),
    text: c.text,
    urgent: true,
  }))

  const mockItems: InboxItem[] = mockComplaints
    .filter((c) => branchIds.has(c.restaurantId))
    .map((c) => {
      const r = restaurants.find((x) => x.id === c.restaurantId)!
      return {
        id: c.id,
        restaurantName: `${r.name} · ${r.branch}`,
        userName: c.userName,
        orderCode: c.orderCode,
        date: c.date,
        text: c.text,
        photoName: c.photoName,
        reply: mockReplies[c.id],
        urgent: !mockReplies[c.id],
      }
    })

  const items = [...generalItems, ...sessionItems, ...mockItems]
  const pending = items.filter((i) => i.urgent).length

  const send = (item: InboxItem) => {
    const text = (drafts[item.id] ?? '').trim()
    if (text.length < 5) return
    if (item.sessionOrderId) respondComplaint(item.sessionOrderId, text)
    else replyMockComplaint(item.id, text)
    setDrafts((d) => ({ ...d, [item.id]: '' }))
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-neutral-900">
            Reclamos
          </h1>
          <p className="text-sm text-neutral-500">
            Atiende incidencias con foto y responde al cliente (US4). Tu
            respuesta protege la reputación del local.
          </p>
        </div>
        {pending > 0 && (
          <Badge variant="danger" icon={<MessageSquareWarning size={12} />}>
            {pending} {pending === 1 ? 'urgente' : 'urgentes'}
          </Badge>
        )}
      </header>

      {items.length === 0 && (
        <Card className="py-10 text-center text-sm text-neutral-500">
          No hay reclamos pendientes. <span aria-hidden="true">🎉</span>
        </Card>
      )}

      {items.map((item) => (
        <Card
          key={item.id}
          className={item.urgent ? 'border-2 border-red-200' : ''}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-bold text-neutral-900">{item.userName}</p>
              <p className="text-xs text-neutral-400">
                {item.restaurantName} · Pedido {item.orderCode} · {item.date}
              </p>
            </div>
            {item.urgent ? (
              <Badge variant="danger">Urgente</Badge>
            ) : (
              <Badge variant="success" icon={<CheckCircle2 size={11} />}>
                Resuelto
              </Badge>
            )}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            {item.text}
          </p>
          {item.photoName && (
            <p className="mt-1 flex items-center gap-1 text-xs text-neutral-400">
              <Camera size={12} /> Foto adjunta: {item.photoName}
            </p>
          )}

          {item.reply ? (
            <div className="mt-3 rounded-2xl bg-brand-50 p-3">
              <p className="text-xs font-bold text-brand-800">Tu respuesta</p>
              <p className="mt-0.5 text-sm text-brand-900/80">{item.reply}</p>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <textarea
                value={drafts[item.id] ?? ''}
                onChange={(e) =>
                  setDrafts((d) => ({ ...d, [item.id]: e.target.value }))
                }
                placeholder="Escribe tu respuesta: ofrece un reembolso, una reposición o una aclaración..."
                rows={2}
                className="w-full resize-none rounded-2xl border border-neutral-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
              />
              <Button
                size="sm"
                disabled={(drafts[item.id] ?? '').trim().length < 5}
                onClick={() => send(item)}
              >
                Responder y marcar resuelto
              </Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  )
}
