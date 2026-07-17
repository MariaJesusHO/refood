# Architecture — ReFood Perú

## System overview

ReFood Perú is a single-repository, single-deploy prototype with two distinct digital surfaces sharing a common foundation.

```mermaid
graph TB
    subgraph "Consumer surface — Mobile PWA"
        AUTH["/auth<br/>Register / Log in"]
        EXPLORE["/explore<br/>Bag discovery"]
        MAP["/mapa<br/>Geolocation"]
        ORDERS["/pedidos<br/>Order history"]
        FAV["/favoritos<br/>Saved restaurants"]
        AYUDA["/ayuda<br/>Help & support"]
        REFI["/refi<br/>AI assistant"]
        PROFILE["/perfil<br/>Gamification"]
    end

    subgraph "Business surface — Web portal"
        BAUTH["/negocios<br/>Company login"]
        DASH["/negocios<br/>Dashboard"]
        BAGS["/negocios/bolsas<br/>Bag management"]
        VALIDATE["/negocios/validar<br/>Pedidos — pickup validation"]
        PREDICT["/negocios/prediccion<br/>Demand forecast"]
    end

    subgraph "Shared layer"
        DS["Design system<br/>src/components/ui<br/>Button · Input · Card · Badge…"]
        DATA["Mock data<br/>src/data<br/>restaurants · bags · orders"]
        STORE["Zustand stores<br/>session · business · activity · prefs"]
        I18N["i18n<br/>react-i18next"]
    end

    AUTH & EXPLORE & MAP & ORDERS & FAV & AYUDA & REFI & PROFILE --> DS & DATA & STORE & I18N
    BAUTH & DASH & BAGS & VALIDATE & PREDICT --> DS & DATA & STORE
```

## Route tree

```mermaid
graph LR
    ROOT["/"] --> ML[MobileLayout]
    ML --> AUTH[auth]
    ML --> ONB[onboarding]
    ML --> PREF[preferencias]
    ML --> AS[AppShell]
    AS --> HOME[index — Explorar]
    AS --> REST["restaurante/:id"]
    AS --> BOOK["reserva/:bagId"]
    AS --> REFI[refi]
    AS --> MAP[mapa]
    AS --> PED[pedidos]
    AS --> PEDDET["pedidos/:orderId"]
    AS --> FAV[favoritos]
    AS --> AYUDA[ayuda]
    AS --> PERFIL[perfil]

    NEG["/negocios"] --> BL[BusinessLayout]
    BL --> DASH[index — Dashboard]
    BL --> BOLSAS[bolsas]
    BL --> PRED[prediccion]
    BL --> VAL[validar]
    BL --> REC[reclamos]
    BL --> DON[donaciones]
```

## Component hierarchy

```mermaid
graph TB
    subgraph "Layouts"
        ML[MobileLayout<br/>phone frame on desktop]
        AS[AppShell<br/>tab bar + outlet]
        BL[BusinessLayout<br/>sidebar + topbar]
    end

    subgraph "Design-system primitives — src/components/ui/"
        BTN[Button]
        INP[Input<br/>+ password toggle]
        CRD[Card]
        BDG[Badge]
        CHP[Chip]
        BS[BottomSheet]
        SH[ScreenHeader]
        TB[TabBar]
        PP[PhonePortal]
    end

    subgraph "Shared component"
        BAG[BagCard]
    end

    subgraph "Feature screens"
        CSCREENS["Consumer screens (app/)"]
        BSCREENS["Business screens (business/)"]
    end

    ML --> AS
    AS --> CSCREENS
    BL --> BSCREENS
    CSCREENS --> BTN & INP & CRD & BDG & CHP & BS & SH & TB & PP & BAG
    BSCREENS --> BTN & INP & CRD & BDG
```

## State management

Four Zustand stores, each scoped to a single concern:

| Store | State | Notes |
|---|---|---|
| `session.ts` | Consumer auth state, user profile, auth method | `isRegister` flag controls onboarding redirect |
| `business.ts` | Selected company (demo), business session | Resets on logout |
| `activity.ts` | Order history, active rescues, general complaints | `generalComplaints` array surfaced in business ComplaintsScreen; persisted in memory for session |
| `prefs.ts` | Dietary preferences, onboarding completion flag | Drives `PreferencesScreen` and explore filters |

## Design decisions

### One repo, one Vercel deploy

Consumer app and business portal share the design system (`src/components/ui`), mock data (`src/data`), and Zustand stores. Splitting into two repos would require publishing the design system as an npm package or duplicating it — unnecessary overhead at prototype scale.

**How it deploys:** `vercel.json` configures a SPA fallback so both `/` and `/negocios` route correctly on the CDN.

### MobileLayout phone frame

The consumer PWA is mobile-first by design. On desktop viewports it renders inside a phone-shaped frame (`max-w-md`, `sm:max-h-[52rem]`, `sm:rounded-[2rem]`) so the prototype reads as an intentional mobile demo, not an unfinished responsive layout.

The business portal (`BusinessLayout`) uses the full viewport — it targets restaurant staff at a desktop terminal or tablet.

### Mock data, no backend

All restaurant, bag, and order data are static TypeScript fixtures in `src/data/`. `mockOrders.ts` adds 14 pre-seeded `Order` objects (one per business branch) so the business Pedidos screen always shows a populated list during the demo — timestamps are generated at module load time so relative labels ("hace X min") stay realistic. This makes the prototype:
- Runnable anywhere with `npm run dev` — no credentials, no environment variables
- Fully type-checked (TypeScript enforces data shape)
- Demonstrable offline

### Tailwind v4 with CSS custom properties

Brand tokens are defined as CSS custom properties in `index.css` and surfaced as Tailwind utilities (`brand-600`, `cream`, etc.). No external token pipeline is needed at this scale — the design system stays auditable directly in the source.

### Password toggle in the Input primitive

The show/hide password button lives inside the shared `Input` component (not in each screen) because it is purely presentational behavior with no domain logic. Both `AuthScreen` and `BusinessLogin` inherit it automatically.

## Component inventory

| Component | Location | Used by |
|---|---|---|
| `Button` | `src/components/ui/Button.tsx` | All screens |
| `Input` | `src/components/ui/Input.tsx` | Auth, BusinessLogin, search fields |
| `Card` | `src/components/ui/Card.tsx` | Explore, Restaurant, Dashboard |
| `Badge` | `src/components/ui/Badge.tsx` | Bag status, order state, complaints |
| `Chip` | `src/components/ui/Chip.tsx` | Preference selector, filters |
| `BottomSheet` | `src/components/ui/BottomSheet.tsx` | Booking, map detail |
| `ScreenHeader` | `src/components/ui/ScreenHeader.tsx` | All consumer sub-screens |
| `TabBar` | `src/components/ui/TabBar.tsx` | AppShell |
| `PhonePortal` | `src/components/ui/PhonePortal.tsx` | Overlays within phone frame |
| `BagCard` | `src/components/BagCard.tsx` | ExploreScreen, MapScreen, FavoritesScreen |
| `FavoritesScreen` | `src/screens/app/FavoritesScreen.tsx` | AppShell — /favoritos |
| `AyudaScreen` | `src/screens/app/AyudaScreen.tsx` | AppShell — /ayuda (FAQ accordion, complaint form) |
