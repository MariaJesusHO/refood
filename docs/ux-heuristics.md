# UX Quality — Nielsen's Heuristics Audit

> Conducted: July 2026  
> Evaluator: AI-assisted design review (`ai-ux-engineering` pipeline)  
> Coverage: consumer PWA (`/`) + business portal (`/negocios`)  
> Framework: [Nielsen's 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)

---

## Audit summary

| # | Heuristic | Pre-audit | Post-audit |
|---|---|---|---|
| H1 | Visibility of system status | ✅ Pass | ✅ Pass |
| H2 | Match between system and the real world | ⚠️ Partial | ✅ Addressed |
| H3 | User control and freedom | ⚠️ Partial | ✅ Addressed |
| H4 | Consistency and standards | ✅ Pass | ✅ Pass |
| H5 | Error prevention | ⚠️ Partial | ✅ Addressed |
| H6 | Recognition rather than recall | ⚠️ Partial | ✅ Addressed |
| H7 | Flexibility and efficiency of use | ⚠️ Partial | ✅ Addressed |
| H8 | Aesthetic and minimalist design | ⚠️ Partial | ✅ Addressed |
| H9 | Help users recognize, diagnose, and recover | ⚠️ Partial | ✅ Addressed |
| H10 | Help and documentation | ⚠️ Partial | ✅ Addressed |

**Overall:** 3/10 heuristics fully passing before the audit cycle. All 10 fully addressed after it.

---

## H1 — Visibility of system status ✅

The system kept users informed at every step before the audit:

- **Booking flow** shows live stage transitions (`form → confirm → processing → success`) with a spinner while payment processes.
- **Business Pedidos screen** runs a QR scanner state machine: `idle → scanning → match / mismatch / expired / error`, with distinct visual feedback for each state.
- **Push notification simulation** appears as a slide-down banner when a favorited restaurant publishes bags.
- **Bag availability** is communicated on every card (quantity counter, pickup window, "Agotado" / "Recojo finalizado" labels).

No changes required.

---

## H2 — Match between system and the real world ✅

**Finding:** The term "bolsa sorpresa" is industry jargon (from Too Good To Go). New users had no explanation of what it means or what to expect in terms of content variability.

**Fix:** Added a persistent ⓘ ("Info") icon next to the "Bolsas disponibles" heading in `ExploreScreen`. Tapping it opens a `BottomSheet` that explains the concept in plain language — always reachable, not just on first visit.

```
ExploreScreen.tsx — "Bolsas disponibles" heading row
  └── Info icon → tooltipOpen BottomSheet
        "Es una bolsa con alimentos del día que restaurantes, panaderías y hoteles
         no pudieron vender pero están en perfecto estado..."
```

---

## H3 — User control and freedom ✅

**Findings:**
1. No way to cancel a reservation once placed.
2. No way to edit a published review.
3. No undo after sending a complaint — a user who tapped "Enviar" by accident was stuck.
4. The "Bolsa sorpresa" tooltip was originally one-shot (first-visit only), removing future access.

**Fixes:**

| Gap | Implementation |
|---|---|
| Cancel reservation | "Cancelar reserva" button in `OrderDetailScreen` (only when `status === 'reserved'`); confirmation `BottomSheet` warns about QR invalidation and refund timing |
| Edit review | "Editar" button on published review card pre-populates `rating` + `reviewText`; calls `addReview` (overwrites) on submit |
| Undo complaint — order detail | Complaint held in local state for 5 s before `addComplaint` is called; fixed bottom snackbar with "Deshacer" cancels within the window |
| Undo complaint — help screen | Same optimistic pattern in `AyudaScreen`; pending card shows with "Deshacer envío"; `confirmed` state triggers only after timer fires |
| Tooltip always available | Info icon permanently visible; no longer hidden after first view |

---

## H4 — Consistency and standards ✅

Consumer app and business portal share the same design-system primitives (`Button`, `Input`, `Card`, `Badge`, `Chip`, `BottomSheet`) and the same token palette (`brand-*`, `neutral-*`, `cream`). The visible difference between surfaces (cream/white for consumer, white/sidebar for business) is intentional audience differentiation, not inconsistency.

No changes required.

---

## H5 — Error prevention ✅

**Findings:**
1. Auth form accepted any input: no email format validation, no phone format validation, weak passwords accepted silently.
2. Phone input accepted special characters and digits beyond E.164 limits (up to 22 characters with commas/dots observed in testing).
3. Payment was triggered with a single tap — no confirmation step.

**Fixes:**

| Gap | Implementation |
|---|---|
| Auth form validation | `validateEmail` (RFC regex), `validatePhone` (7–15 digits, `+` only as leading char), `validatePassword` (8+ chars, uppercase, digit, special char) — per-field inline errors, clears on change |
| Phone input sanitization | `onChange` strips `[^+\d]`, prevents `+` except as first character, `maxLength={16}` (E.164 max 15 digits + `+`) |
| Password strength feedback | Live 2×2 requirement checklist appears while typing (8+ chars / uppercase / digit / special); replaces a truncation-prone placeholder |
| Payment confirmation | CTA advances to `'confirm'` stage → confirmation `BottomSheet` shows item thumbnail, method, and total → "Confirmar pago" calls `processPayment` |

---

## H6 — Recognition rather than recall ✅

**Findings:**
1. No search history in the Explore feed — users who had already typed a query had to retype it every session.
2. Decorative emoji in profile badges had no accessible alternative — screen readers would announce the Unicode character name rather than the badge context.
3. Interactive stars (rating) had no ARIA labels — assistive technology could not determine the selected value or interact correctly.

**Fixes:**

| Gap | Implementation |
|---|---|
| Search history | Up to 5 recent searches persisted in `localStorage` (`refood-recent-searches`); shown as removable chips when the input is focused and empty; "Limpiar" clears all; individual × removes one entry; pressing Enter saves the current query |
| Decorative emoji | Badge emoji: `role="img" aria-label={badge.name}`; impact metric emoji: `role="img" aria-label="Comida salvada"` etc.; inline decorative 🌱: `aria-hidden="true"` |
| Star ratings (interactive) | Container: `role="group" aria-label="Calificación"`; each star button: `aria-label="${i} estrella(s)"` + `aria-pressed={i <= rating}` |
| Star ratings (display) | Container span: `aria-label="${rating} de 5 estrellas"`; individual Star icons: `aria-hidden` |

---

## H7 — Flexibility and efficiency of use ✅

**Finding:** The Explore feed had no sorting control. Power users who prioritize price or distance over the default relevance ranking had no way to adjust — they were forced to manually scan the full list.

**Fix:** Added an "Ordenar por" section at the top of the existing filter `BottomSheet`:

```
SortKey: 'relevance' | 'price' | 'distance' | 'rating'
```

- Current sort label shown inline next to the "Bolsas disponibles" heading.
- Active sort counted in the filter badge (so users see it's applied).
- "Limpiar" in the filter sheet resets sort back to `'relevance'`.
- Relevance sort: prefs alignment → favorite category → distance (original behavior preserved as default).

---

## H8 — Aesthetic and minimalist design ✅

**Findings:**
1. `OrderDetailScreen` showed everything in a single long scroll: QR code, order summary, review form, complaint form — unrelated content competing for attention.
2. Achievement badge descriptions were truncated at `text-[10px]` (below readable threshold on most devices).

**Fixes:**

| Gap | Implementation |
|---|---|
| OrderDetailScreen density | Restructured into 3 tabs with an animated underline indicator: **Recojo** (QR + cancel/scan), **Detalle** (restaurant, bag, total), **Reseña** (review + complaint). Dot badge on the Reseña tab when a review is pending. "Dejar reseña →" shortcut on the Recojo tab after pickup removes the need to discover the tab independently. |
| Badge description size | Bumped from `text-[10px]` → `text-[11px]` |

---

## H9 — Help users recognize, diagnose, and recover from errors ✅

**Findings:**
1. Payment failure had no UI — the booking flow only modeled a success path. If payment failed, the user saw no feedback and had no recovery path.
2. The QR validation error in `ValidateScreen` leaked internal order IDs: `"Código no corresponde a este pedido. Código encontrado: RF-XXXXX."` — confusing for the operator and exposing store identifiers.

**Fixes:**

| Gap | Implementation |
|---|---|
| Payment failure recovery | Added `'failed'` stage to `BookingScreen`; ~25 % simulated failure rate for digital payments. Failed state shows `AlertTriangle` icon with a plain-language explanation, **Reintentar pago** (back to confirm sheet, method preserved) and **Cambiar método de pago** (back to form). |
| QR error message | `"Código no corresponde a este pedido. Código encontrado: ${wrongOrderCode}."` → `"El QR pertenece a otro pedido. Verifica que estés escaneando el código correcto."` — no internal ID exposure, actionable guidance. |

---

## H10 — Help and documentation ✅

**Findings:**
1. The FAQ accordion in `AyudaScreen` had no search — users with 6 questions had to scan all of them manually. This would not scale as the FAQ grows.
2. The `OrderDetailScreen` complaint form had no photo-attachment option, even though the business portal (`ComplaintsScreen`) showed photos associated with complaints.
3. No "Cómo llegar" action on the restaurant map — users had to copy the address manually to navigate.

**Fixes:**

| Gap | Implementation |
|---|---|
| FAQ search | Live-filter input above the accordion (`faqQuery` state); results filter across both question and answer text; empty-state message when nothing matches; open state keyed by question text (not index) so expansion works correctly while filtering |
| Photo in order complaint | File input, thumbnail preview with "Quitar foto", "Adjuntar foto" outline button in `OrderDetailScreen` — matches the existing pattern in `AyudaScreen` |
| "Cómo llegar" link | External `<a>` link to `maps.google.com/?q={lat},{lng}` below the `react-leaflet` map in `RestaurantScreen`; `target="_blank" rel="noopener noreferrer"` |

---

## Accessibility pass (cross-cutting)

Applied across the full audit cycle independently of individual heuristics:

| Area | What changed |
|---|---|
| Button focus rings | `focus-visible:ring-2 focus-visible:ring-offset-2` added to all `Button` variants with per-variant ring color |
| WCAG 1.4.4 (pinch zoom) | `user-scalable=no` removed from `index.html` |
| Business login selection state | `aria-pressed` on company selector cards + visible focus ring decoupled from selection ring |
| Onboarding slides | Emoji container: `role="img" aria-label={slide.title}` |
| BagCard and MapScreen | Rating span: `aria-label="${restaurant.rating} estrellas"`, Star icon `aria-hidden` |
| Publish success banner (BagsScreen) | `role="status"` on the AnimatePresence success banner |

---

## Patterns used

These recurring patterns emerged from the audit work and are available for reuse elsewhere in the codebase:

### Optimistic undo
Used for complaint submission in both `OrderDetailScreen` and `AyudaScreen`. The action is held in local state for 5 seconds before hitting the store; a bottom snackbar or inline card shows a "Deshacer" option. If not undone, the store action fires on timeout. Component unmount clears the timer via `useEffect` cleanup.

```tsx
const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
useEffect(() => () => { if (undoTimer.current) clearTimeout(undoTimer.current) }, [])

const submit = (payload) => {
  setPending(payload)
  undoTimer.current = setTimeout(() => {
    store.add(payload)
    setPending(null)
  }, 5000)
}
const undo = () => { clearTimeout(undoTimer.current!); setPending(null) }
```

### Search history with localStorage
Used in `ExploreScreen`. Persisted in `localStorage`, deduplicated, capped at 5 entries. Rendered as chips when the input is focused and empty; each chip has an individual × to remove it.

```tsx
const [recentSearches, setRecentSearches] = useState<string[]>(() => {
  try { return JSON.parse(localStorage.getItem('refood-recent-searches') ?? '[]') }
  catch { return [] }
})
const addToHistory = (q: string) => {
  const updated = [q, ...recentSearches.filter(s => s !== q)].slice(0, 5)
  setRecentSearches(updated)
  localStorage.setItem('refood-recent-searches', JSON.stringify(updated))
}
```

### Tabbed detail layout
Used in `OrderDetailScreen`. Three tabs with a shared `motion.span` underline using `layoutId="tab-indicator"` (Framer Motion layout animation). Active tab determined by `activeTab` state; dot indicator badge when a pending action exists on a non-focused tab.

### BottomSheet as confirmation gate
Used in `BookingScreen` and `OrderDetailScreen`. Destructive or irreversible actions go through a `BottomSheet` confirmation step showing a summary of what will happen, with a primary action and a "Cancelar" / ghost cancel.
