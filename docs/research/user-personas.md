# User Personas — ReFood Perú

Derived from desk research, field surveys, and in-depth interviews with consumers and food business operators in Lima Metropolitana (UX Research phase, UPC 2026-1).

---

## Ana Quispe — Consumer

**"I want to eat well and spend less, but I also want to feel like I'm doing something good for the planet."**

### Profile

| Attribute | Detail |
|---|---|
| Age | 24 |
| Occupation | University student + part-time barista |
| Location | Miraflores / San Miguel (Lima) |
| Income | S/ 800 – 1 200 / month |
| Devices | Android phone (primary), laptop (secondary) |
| Digital payments | Yape, Plin daily |
| Food habits | Eats out 3–4 times per week; conscious of price and origin |

### Goals

- Find quality food at affordable prices, especially near her university or workplace.
- Feel that her purchase has a positive environmental impact without extra effort.
- Have a fast, reliable experience — she has limited time between classes and shifts.
- Trust that reduced-price food is safe and from a recognized business.

### Frustrations

- Delivery apps show regular prices; she has no way to access surplus at a discount.
- She doesn't know which nearby restaurants have food left over at closing time.
- She has tried a "discount meal" before and was disappointed by quality — she now needs social proof (reviews, brand recognition) before trying again.
- Long app flows waste time she doesn't have.

### UX implications

- Bag discovery must be geolocation-first and show closing time prominently.
- Business name and logo must be visible — brand recognition replaces prior quality trust.
- The booking flow must complete in under 60 seconds.
- Impact metrics (CO₂ avoided, meals rescued) must appear passively — she should not have to seek them out.
- Reviews and pickup ratings must be visible before commitment.

### Journey touchpoints

```
Awareness (social media / friend) 
  → Downloads app 
  → Onboarding (dietary preferences) 
  → Explore feed (nearby bags, closing time) 
  → Selects bag from known restaurant 
  → Books with digital payment 
  → Picks up at counter with QR code 
  → Rates experience 
  → Returns for next rescue
```

---

## Carlos Mendoza — Restaurant Operator

**"I already know what's going to be left over at closing time. I just don't have a fast way to move it."**

### Profile

| Attribute | Detail |
|---|---|
| Age | 38 |
| Occupation | Branch manager, cafeteria chain |
| Location | San Isidro (Lima) |
| Devices | Tablet at POS, shared desktop in back office |
| Tech comfort | Uses delivery platforms (Rappi, PedidosYa), WhatsApp Business |
| Shift | 7:00 – 20:00; decisions about surplus happen from 17:00 |

### Goals

- Recover at least the cost of raw materials from items that would otherwise be thrown away.
- Publish surplus quickly (under 2 minutes) without disrupting service operations.
- Validate customer pickups without calling a supervisor or leaving the counter.
- See aggregate waste-reduction data for corporate sustainability reports.
- Attract new customers who discover the branch through the platform.

### Frustrations

- Current process: writes leftovers on a whiteboard, occasionally posts on Instagram, rarely sells anything.
- Existing delivery platforms require full menu management, pricing, and photography — too slow for end-of-day surplus.
- Fears that "discounted food" will signal poor quality to regular customers or hurt the brand.
- No easy way to document food rescued for ESG compliance.

### UX implications

- Bag creation must take under 2 minutes with smart defaults (price, quantity, pickup window).
- Pickup validation must work at the counter with one tap — no multi-step confirmation.
- The platform must frame surplus as "rescue" not "leftovers" throughout the UI copy.
- Dashboard KPIs must be readable at a glance (bags sold today, CO₂ avoided this month).
- The company selector at login must clearly show which account is active and what email is associated with it.

### Journey touchpoints

```
Business hears about ReFood (B2B outreach / referral)
  → Onboarding call with ReFood team
  → Staff trains on web portal (15 min)
  → 17:00 — operator assesses today's surplus
  → Creates surprise bag: category, quantity, price, pickup window (< 2 min)
  → Platform notifies nearby consumers
  → Consumer arrives → operator scans QR / enters code
  → Dashboard updates: +1 bag rescued, impact metric
  → Weekly report exported for sustainability team
```

---

## Research methods used

- **Desk research:** Review of Too Good To Go model, Peruvian food waste statistics (PNUD, MINAM, WFP), and competitive benchmarking (Rappi, PedidosYa, local apps).
- **Survey:** Online questionnaire distributed to university students and young professionals in Lima (n = 87 responses).
- **In-depth interviews:** Semi-structured interviews with cafeteria and restaurant staff at urban formal businesses.
- **Affinity mapping:** Clustering of interview insights to identify shared themes.
- **Empathy maps:** Constructed per persona from interview data.

Related artifacts:
- [`docs/research/journey-maps.md`](journey-maps.md)
