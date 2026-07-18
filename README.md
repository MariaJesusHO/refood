# ReFood Perú

A research-informed prototype of a **food-rescue platform** that connects Lima's formal food businesses with consumers who want to buy surplus meals at reduced prices — before they are thrown away.

Two complementary digital surfaces built in a single repository:

- **Consumer mobile PWA** (`/`) — discover, reserve, and pick up surprise bags near you.
- **Business web portal** (`/negocios`) — manage surplus bags, validate pickups, and track environmental impact.

> Academic prototype developed for the course *Diseño y Tecnologías UX*, Ingeniería de Sistemas, Universidad Peruana de Ciencias Aplicadas (UPC), 2026-1.
> No backend, no real transactions — all data is simulated for demonstration purposes.

**Live demo:** [re-food-brown.vercel.app](https://re-food-brown.vercel.app)

---

## Table of Contents

1. [The Problem](#1-the-problem)
2. [Users](#2-users)
3. [Product Scope](#3-product-scope)
4. [Key Flows](#4-key-flows)
5. [Architecture](#5-architecture)
6. [Design System](#6-design-system)
7. [UX Quality](#7-ux-quality)
8. [How to Run](#8-how-to-run)
9. [Routes](#9-routes)
10. [Roadmap](#10-roadmap)
11. [Documentation](#11-documentation)
12. [Stack](#12-stack)

---

## 1. The Problem

Peru faces a critical paradox: **~12 million tons of food are lost or wasted per year** (47.6 % of the national food supply) while 51 % of Peruvian families live with food insecurity.

| Indicator | Value | Source |
|---|---|---|
| Food lost in the supply chain | ~12 million MT/year (47.6 % of national supply) | PNUD |
| Waste per capita | ~67 kg/person/year | MINAM |
| Families with food insecurity | 51 % | Blas Rodríguez, 2022 |
| Urban solid waste | ~23 000 MT/day (only 1.9 % recycled) | López, 2025 |

The core friction is not the existence of surplus — it is **the absence of a reliable, fast, traceable digital channel** to connect that surplus with willing buyers before the food is discarded.

Formal food businesses (restaurants, bakeries, cafeterias, supermarkets) often know in advance which items will be left over at close of business, but that knowledge stays as informal staff memory. It never becomes a rescue decision.

---

## 2. Users

### Ana — Consumer

> *"I want to eat well and spend less, but I also want to feel like I'm doing something good."*

- University student or young professional in Lima.
- Uses apps daily; comfortable with digital payments (Yape, Plin).
- Motivated by price savings and environmental impact, but distrusts "reduced price" food unless the source is a recognized formal business.
- Core need: discover nearby surplus bags quickly, confirm pickup time, and know what to expect without unwanted surprises.

### Carlos — Restaurant Operator

> *"I already know what's going to be left over. I just don't have a way to move it fast enough."*

- Manages a cafeteria, bakery, or restaurant chain branch.
- Works at a terminal or tablet at the point of sale.
- Needs to publish surplus in under a minute, validate pickups without friction, and see aggregate impact without generating manual reports.
- Core concern: not damaging the brand by associating it with "leftover" food.

Full research artifacts: [`docs/research/`](docs/research/)

---

## 3. Product Scope

### Consumer app (PWA, mobile-first)

| Screen | What it does |
|---|---|
| Auth | Register or log in via email, phone, Google, or Apple |
| Onboarding | Set dietary preferences and food categories |
| Explore | Discover surprise bags nearby, sorted by distance and closing time |
| Restaurant | Detail view: menu, opening hours, reviews, map |
| Booking | Reserve a bag with pickup window |
| Map | Geolocation view with available bags |
| Orders / Order detail | Track active and past rescues with QR pickup code |
| Favourites | View favorited restaurants and their available bags for today |
| Help & Support | FAQ accordion, general complaint form, and contact details |
| Refi | AI assistant — answers questions about food waste, bags, and impact |
| Profile | Gamification level, badges, impact metrics, food preferences, help link |

### Business web portal (desktop-optimized)

| Screen | What it does |
|---|---|
| Login | Select demo company, enter corporate credentials |
| Dashboard | KPI overview: bags sold, revenue recovered, CO₂ avoided, active complaints |
| Bags | Create and manage surprise bag listings: price, quantity, pickup window |
| Pedidos | Pending orders list; validate each pickup by scanning QR or entering code manually — full scanner-hardware simulation flow |
| Predictions | AI-powered demand forecast per day and time slot |
| Complaints | Handle and resolve consumer complaints |
| Donations | Log food donations to partner NGOs |

---

## 4. Key Flows

### Consumer journey

```mermaid
flowchart LR
    A(["/auth"]) --> B([Onboarding])
    B --> C([Preferencias])
    C --> D([Explorar])
    D --> E([Restaurante])
    E --> F([Reservar bolsa])
    F --> G([Mis pedidos])
    G --> H([Detalle + QR])
    D --> I([Mapa])
    D --> J([Refi IA])
    D --> K([Favoritos])
    D --> L([Perfil])
    L --> M([Ayuda y soporte])
```

### Business journey

```mermaid
flowchart LR
    A(["/negocios"]) --> B([Dashboard])
    B --> C{Gestión}
    C --> D([Bolsas sorpresa])
    C --> E([Pedidos / Validar recojos])
    C --> F([Predicción IA])
    C --> G([Reclamos])
    C --> H([Donaciones])
```

### Ecosystem

```mermaid
graph TB
    subgraph Consumer["Consumer surface (PWA)"]
        APP["Mobile app — /auth, /explore, /mapa…"]
    end
    subgraph Business["Business surface (web)"]
        WEB["Web portal — /negocios/…"]
    end
    subgraph Shared["Shared layer (same repo)"]
        DS["Design system — src/components/ui"]
        DATA["Mock data — src/data"]
        STORE["Zustand stores — session, business, activity, prefs"]
        I18N["i18n — src/i18n"]
    end
    APP --> DS & DATA & STORE & I18N
    WEB --> DS & DATA & STORE
```

---

## 5. Architecture

### Repository structure

```
refood/
├── index.html                   Entry point (PWA manifest, viewport, fonts)
├── src/
│   ├── App.tsx                  Route tree: / (consumer) + /negocios (business)
│   ├── main.tsx                 React root + router + i18n bootstrap
│   ├── index.css                Tailwind v4 global styles + CSS custom properties
│   │
│   ├── components/
│   │   ├── BagCard.tsx          Shared bag listing card
│   │   └── ui/                  Design-system primitives
│   │       ├── Badge.tsx
│   │       ├── BottomSheet.tsx
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Chip.tsx
│   │       ├── Input.tsx        Accessible input with show/hide password toggle
│   │       ├── PhonePortal.tsx
│   │       ├── ScreenHeader.tsx
│   │       └── TabBar.tsx
│   │
│   ├── layouts/
│   │   ├── MobileLayout.tsx     Phone-frame shell (consumer PWA demo on desktop)
│   │   ├── AppShell.tsx         Authenticated consumer shell with tab bar
│   │   └── BusinessLayout.tsx   Full-width sidebar layout (business portal)
│   │
│   ├── screens/
│   │   ├── app/                 Consumer screens (AuthScreen, ExploreScreen…)
│   │   ├── business/            Business screens (DashboardScreen, BagsScreen…)
│   │   └── dev/                 Dev-only: UIGallery, DataPreview
│   │
│   ├── store/                   Zustand state management
│   │   ├── session.ts           Consumer authentication + user profile
│   │   ├── business.ts          Business session + selected company
│   │   ├── activity.ts          Order history and rescues
│   │   └── prefs.ts             Dietary preferences + onboarding state
│   │
│   ├── data/                    Typed mock data (restaurants, bags, orders…)
│   └── i18n/                    Internationalization (react-i18next)
│
├── docs/
│   ├── architecture.md          System diagrams and design decisions
│   ├── research/                UX research artifacts (personas, journey maps)
│   └── ux-feedback-2026-07.md  Heuristic audit response (July 2026)
│
├── public/                      Static assets (favicon, PWA icons)
└── vercel.json                  Deployment configuration (SPA fallback)
```

### Key design decisions

| Decision | Rationale |
|---|---|
| **One repo, one deploy** | Consumer app and business portal share the design system, mock data, and stores. Splitting would duplicate the component library without benefit at prototype scale. |
| **MobileLayout renders a phone frame on desktop** | The consumer PWA is mobile-first by design. Wrapping it in a phone-shaped container at 52 rem max-height on desktop makes the demo intent clear without a separate viewport. |
| **Zustand over Context** | Simple, flat state for a prototype with no server state — avoids boilerplate while keeping stores testable and typed. |
| **Tailwind v4 with CSS custom properties** | Token-based colors and spacing defined in `index.css` — single source of truth, no external token pipeline required at this scale. |
| **Mock data, no backend** | All restaurant, bag, and order data is static TypeScript fixtures. The prototype runs anywhere without credentials. |

Full decision log: [`docs/architecture.md`](docs/architecture.md)

---

## 6. Design System

Nine shared primitives in `src/components/ui/` cover the full UI surface of both portals:

| Component | Purpose |
|---|---|
| `Button` | Primary, outline, ghost, and destructive variants; size sm/md/lg |
| `Input` | Labeled inputs with icon slot, error state, accessible show/hide password |
| `Card` | Base container with consistent border-radius and shadow tokens |
| `Badge` | Status indicators: success, warning, error, neutral |
| `Chip` | Selectable filter chips (dietary preferences, categories) |
| `BottomSheet` | Mobile-native slide-up panel with drag handle |
| `ScreenHeader` | Consistent top bar with back navigation and action slots |
| `TabBar` | Bottom navigation for the consumer app shell |
| `PhonePortal` | Portal renderer for overlays inside the phone frame |

All visual values — spacing, color, typography, border-radius — come from the `brand-*` and `neutral-*` token palette defined in `index.css`. No hardcoded `#hex` or `px` values in component code.

---

## 7. UX Quality

ReFood was evaluated against **Nielsen's 10 Usability Heuristics** in a structured audit covering both surfaces. The audit started with 3 out of 10 heuristics fully passing; all 10 were addressed through a prioritized implementation cycle.

| Result | Count |
|---|---|
| Fully passing before audit | 3/10 |
| Gaps identified and addressed | 7/10 |
| High-priority fixes | 2 |
| Medium-priority fixes | 5 |
| Low-priority fixes | 3 |
| Additional improvements | 8 |

Key areas addressed:

- **Error prevention (H5):** auth form validation (email, phone E.164, strong password with live checklist), payment confirmation gate before processing.
- **User control (H3):** cancel reservation, edit published review, 5-second undo window after sending a complaint (both in order detail and help screen).
- **Recovery from errors (H9):** payment failure UI with "Reintentar" / "Cambiar método" paths; QR error message rewritten to remove internal ID leakage.
- **Recognition over recall (H6):** search history with localStorage persistence; ARIA labels on all star ratings and decorative emoji.
- **Information density (H8):** `OrderDetailScreen` restructured from a single long scroll into three tabs (Recojo / Detalle / Reseña) using Framer Motion layout animation.
- **Efficiency (H7):** sort-by control (relevance / price / distance / rating) integrated into the existing Explore filter sheet.
- **Help and documentation (H10):** live-filter search over FAQ; "bolsa sorpresa" explanation tooltip always accessible; "Cómo llegar" link from restaurant map.

Full audit findings, per-heuristic analysis, and reusable patterns: [`docs/ux-heuristics.md`](docs/ux-heuristics.md)

---

## 8. How to Run

No backend. No credentials. No environment variables required.

```bash
# Install dependencies
npm install

# Start the development server
npm run dev        # → http://localhost:5173

# Production build (type-checks + bundles)
npm run build

# Preview the production build locally
npm run preview

# Lint
npm run lint
```

---

## 9. Routes

### Consumer app (`/`)

| Route | Screen |
|---|---|
| `/auth` | Register or log in |
| `/onboarding` | Onboarding flow |
| `/preferencias` | Dietary preferences |
| `/` | Explore — bag discovery feed |
| `/restaurante/:id` | Restaurant detail |
| `/reserva/:bagId` | Booking flow |
| `/refi` | Refi AI assistant |
| `/mapa` | Map view |
| `/pedidos` | Order history |
| `/pedidos/:orderId` | Order detail with QR code |
| `/favoritos` | Favourites — restaurants and bags saved by the user |
| `/ayuda` | Help & support — FAQ, complaint form, contact |
| `/perfil` | User profile, badges, impact |
| `/dev/ui` | Component gallery (dev only) |
| `/dev/data` | Data inspector (dev only) |

### Business portal (`/negocios`)

| Route | Screen |
|---|---|
| `/negocios` | Dashboard |
| `/negocios/bolsas` | Bag management |
| `/negocios/prediccion` | Demand prediction |
| `/negocios/validar` | Pickup validation |
| `/negocios/reclamos` | Complaints |
| `/negocios/donaciones` | Donations log |

---

## 10. Roadmap

### Prototype complete

- [x] Consumer auth — email, phone, Google, Apple (simulated)
- [x] Onboarding and dietary preference selection
- [x] Explore feed with bag cards, distance, and closing time
- [x] Restaurant detail and booking flow
- [x] Map view with geolocation (Leaflet)
- [x] Orders list and order detail with QR pickup code
- [x] Refi AI assistant
- [x] User profile with gamification levels and badges
- [x] Business login — company selector with explicit selection state
- [x] Dashboard with KPIs (bags sold, revenue, CO₂, complaints)
- [x] Bag management (create, publish, edit)
- [x] Favourites tab — saved restaurants and their today bags
- [x] Help & support screen — FAQ accordion, complaint form, contact
- [x] Demo data for San Miguel district (5 restaurants, 10 bags, 14 pre-seeded orders)
- [x] Pickup validation — per-order state machine: scan QR (hardware simulation) + manual code entry, with error states for connection failure, invalid code, and expired code
- [x] Demand prediction screen with charts
- [x] Complaints management
- [x] Donations log
- [x] PWA manifest (installable on mobile)
- [x] Cross-portal navigation links (consumer ↔ business)
- [x] Accessible password show/hide toggle
- [x] Pinch-zoom re-enabled (WCAG 1.4.4)

### If taken to production

- [ ] Real authentication (JWT / OAuth 2.0)
- [ ] Payment integration (Yape, Plin, card via Culqi or Stripe)
- [ ] Push notifications for bag availability and pickup reminders
- [ ] Backend API (bag inventory, order lifecycle, business analytics)
- [ ] Usability testing with real consumers and restaurant operators
- [ ] Accessibility audit with screen reader and keyboard-only navigation
- [ ] i18n completion (English locale)

---

## 11. Documentation

| Document | Contents |
|---|---|
| [`docs/architecture.md`](docs/architecture.md) | System diagrams, design decisions, component inventory |
| [`docs/ux-heuristics.md`](docs/ux-heuristics.md) | Full Nielsen heuristics audit — per-heuristic evaluation, all findings, implementations, and reusable patterns |
| [`docs/research/user-personas.md`](docs/research/user-personas.md) | Consumer and operator personas with goals, frustrations, and UX implications |
| [`docs/research/journey-maps.md`](docs/research/journey-maps.md) | Customer journey maps for both user types |
| [`docs/ux-feedback-2026-07.md`](docs/ux-feedback-2026-07.md) | External UX/UI report (July 2026) — finding-by-finding response and architecture decisions |

---

## 12. Stack

| Layer | Technology | Version |
|---|---|---|
| Build tool | Vite | 8.x |
| UI runtime | React | 19.x |
| Language | TypeScript (strict) | 6.x |
| Styling | Tailwind CSS | 4.x |
| Routing | React Router | 7.x |
| State management | Zustand | 5.x |
| Animation | Framer Motion | 12.x |
| Maps | Leaflet + react-leaflet | 1.x / 5.x |
| Icons | Lucide React | 1.x |
| QR codes | qrcode.react | 4.x |
| i18n | i18next + react-i18next | 26.x |
| PWA | vite-plugin-pwa | 1.x |
| Linter | oxlint | 1.x |
| Deployment | Vercel | — |

---

## License

MIT — see [LICENSE](LICENSE).
