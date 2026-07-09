import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * Renderiza overlays (sheets, notificaciones) anclados al marco del teléfono
 * en lugar del contenedor con scroll, para que "bottom" y "top" siempre
 * signifiquen los bordes visibles de la pantalla.
 */
export default function PhonePortal({ children }: { children: ReactNode }) {
  const target = document.getElementById('phone-frame') ?? document.body
  return createPortal(children, target)
}
