# Customer Journey Maps — ReFood Perú

---

## Ana Quispe — Consumer journey

### Scenario: first rescue (new user)

| Stage | Action | Thought | Emotion | Touchpoint | Opportunity |
|---|---|---|---|---|---|
| **Awareness** | Sees a friend's Instagram story about a surprise bag from a known cafeteria | "That looks like a good deal — and it's a place I trust." | Curious, slightly skeptical | Social media | Show real bag photos and recognized brand logos in social content |
| **Download** | Finds the app, installs it | "I hope the setup isn't long." | Neutral | App store | Reduce onboarding to 3 screens maximum |
| **Onboarding** | Sets dietary preferences (vegetarian, no nuts) | "Nice that it asks — I hope it actually filters results." | Positive | Preferences screen | Pre-filter the explore feed based on stated preferences |
| **Discover** | Opens explore feed; sees bags near her with closing times | "Only 2 km away and it closes at 20:00 — I have time." | Interested | Explore screen | Show distance and closing countdown prominently |
| **Evaluate** | Opens restaurant detail; reads reviews | "4.7 stars and I recognize the name. I'll try it." | Trust building | Restaurant screen | Surface pickup experience ratings separately from food quality |
| **Book** | Selects bag, pays via Yape | "That was fast — under a minute." | Satisfied | Booking screen | Confirm pickup window and counter location immediately after payment |
| **Pickup** | Arrives at counter, shows QR code | "The staff knew what to do — no awkward explanation needed." | Relieved | Order detail / QR | Train operators to recognize the QR quickly; show counter instructions in-app |
| **Reaction** | Opens bag, finds 2 sandwiches and a pastry worth ~S/ 18 for S/ 6 | "Way more than I expected." | Delighted | Physical experience | Encourage operators to slightly over-fill on first rescues to drive retention |
| **Share** | Rates the experience 5 stars; shares to WhatsApp | "My friend needs to try this." | Proud | Rating screen | Make the share action prominent immediately after rating |
| **Return** | Opens the app again two days later | "I want to see what's near me today." | Habitual | Explore screen | Use push notifications for new bags from previously visited restaurants |

### Pain points to design against

- **Trust gap:** First-time users fear discounted food = low quality. Brand visibility and ratings are the primary trust signals.
- **Time pressure:** Pickup windows are short. In-app countdown and reminder notification are critical.
- **Surprise anxiety:** "Sorpresa" (surprise) bag means unknown content. Clear category labeling (bakery items, hot meals, etc.) reduces anxiety without removing the surprise element.

---

## Carlos Mendoza — Operator journey

### Scenario: end-of-day surplus publication

| Stage | Action | Thought | Emotion | Touchpoint | Opportunity |
|---|---|---|---|---|---|
| **Assessment** | At 17:30 checks what's likely to be surplus by closing (20:00) | "I have about 8 sandwiches and a tray of pastries left." | Pragmatic | Internal / mental model | The platform could surface a pre-filled suggestion based on historical patterns (Predictions screen) |
| **Login** | Opens the web portal on the counter tablet | "I need to find my company account quickly." | Routine | Business login | Company selector with explicit 'Seleccionado' indicator + pre-filled corporate email |
| **Create bag** | Sets category (bakery), quantity (2 bags), price (S/ 7), pickup window (19:00–20:00) | "Took about 90 seconds. Not bad." | Satisfied | Bags screen | Smart defaults from previous publications; one-tap repeat from recent bag |
| **Wait** | Returns to normal service | "I hope someone buys them." | Uncertain | — | Push notification when a bag is reserved so the operator can set it aside |
| **Validation** | Consumer arrives at 19:15, shows QR | "I just scan it and that's it." | Efficient | Validate screen | One-tap validation at the counter; no secondary confirmation needed |
| **Completion** | End of shift: checks dashboard | "+2 bags rescued, S/ 14 recovered, 1.2 kg CO₂ avoided." | Satisfied | Dashboard | Weekly aggregate for sustainability reports |
| **Escalation** | Consumer complaint next day about bag contents | "I need to resolve this without damaging the brand." | Anxious | Complaints screen | Clear complaint detail with resolution workflow and response template |

### Pain points to design against

- **Speed is non-negotiable:** The operator is at the counter during service. Bag creation must take under 2 minutes with no multi-step photography or description writing.
- **Brand protection:** Copy must consistently frame the action as "food rescue" — never "leftovers" or "unsold stock".
- **Staff turnover:** The portal must be learnable in under 15 minutes by new counter staff with no prior training on the platform.
- **Validation confidence:** Operators need a clear success/failure signal at pickup validation — not a status message they have to read.
