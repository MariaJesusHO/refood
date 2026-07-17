# Respuesta al Informe UX/UI — ReFood (julio 2026)

Fuente: `Informe_UX_UI_ReFood.docx` (evaluación heurística de `/auth` y `/negocios`, 14/07/2026).
Proceso: pipeline `ux-engineering-flow` (context intake → governance → implementación → QA).

## Evaluación de los hallazgos

| ID | Hallazgo | Veredicto | Acción |
|---|---|---|---|
| H1 | Zoom deshabilitado (`user-scalable=no`) | ✅ Correcto (barrera WCAG 1.4.4) | Eliminado de `index.html`. |
| H2 | Campos sin etiquetas persistentes en `/auth` | ✅ Correcto | Etiquetas «Correo/Teléfono» y «Contraseña» visibles y asociadas vía `htmlFor` (el componente `Input` ya lo soportaba). |
| H3 | Recorridos consumidor/negocio desconectados | ✅ Correcto | Enlaces cruzados: `/auth` → «Accede al portal de negocios»; `/negocios` → «Volver a ReFood para consumidores». |
| H4 | `/auth` mal adaptado a escritorio | ⚠️ Parcial | El panel alto es el *phone frame* intencional de `MobileLayout` (la app de consumidor es una PWA móvil demostrada en navegador). Se corrigió el síntoma: altura del marco limitada a 52rem y centrado vertical, para que se lea como maqueta de teléfono y no como página inacabada. No se rediseñó a dos columnas: cambiaría la naturaleza móvil del prototipo. |
| H5 | Exceso de decisiones simultáneas en `/auth` | ⚠️ Sobreponderado | El correo ya es el canal por defecto y los proveedores sociales ya están demovidos bajo el divisor «o continúa con». La selección de canal ya persiste al cambiar de modo. Sin cambio estructural. |
| H6 | Sin ver/ocultar contraseña ni recuperación | ✅ Correcto | Botón accesible mostrar/ocultar en `Input` (aria-label + aria-pressed). «¿Olvidaste tu contraseña?» en modo inicio de sesión explica que no aplica en la demo; nota equivalente en `/negocios`. |
| H7 | Consistencia visual parcial | ⚠️ Sobreponderado | Ambos portales ya comparten tokens (paleta `brand`, `rounded-3xl`, `font-display`, componentes `Button`/`Input`). La diferencia de fondo es variación intencional por audiencia. |
| H8 | Selección de negocio poco explícita | ✅ Correcto | Indicador persistente «✓ Seleccionado» + `aria-pressed` + anillo de foco visible separado del estado de selección. |
| H9 | Texto legal con contraste débil | ✅ Correcto | `text-neutral-400` → `text-neutral-500/600` en notas y divisores. |
| H10 | Microcopy sin beneficio inmediato | ✅ Correcto | Añadido «Crea tu cuenta para reservar bolsas sorpresa cerca de ti». |

## Decisiones de arquitectura registradas

- **Monorepo, un solo deploy.** La app de consumidor (`/`) y el portal de negocios (`/negocios`) comparten design system (`src/components/ui`), datos mock (`src/data`) y stores. Separarlos duplicaría el sistema de diseño y complicaría la entrega académica. Un repositorio, un deploy en Vercel, dos superficies documentadas en el README.
- **El toggle de contraseña vive en el primitivo compartido `Input`**: es comportamiento puramente presentacional, sin lógica de negocio (regla 4 de governance).

## Pendientes (no bloqueantes)

- Verificación con lector de pantalla y navegación completa por teclado en flujos internos.
- Estados de carga/error reales cuando exista backend (hoy el acceso es simulado).
