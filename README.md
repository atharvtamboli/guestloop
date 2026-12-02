<div align="center">

# GuestLoop

### Turn every restaurant visit into the next one.

QR-powered ordering, guest loyalty and relationship management for restaurants.

[**Try the interactive demo →**](https://atharvtamboli.github.io/guestloop/?table=02) · [Explore the source](https://github.com/atharvtamboli/guestloop)

</div>

## Why GuestLoop?

Restaurants spend every day attracting diners. GuestLoop helps them build a direct relationship with those guests, bring them back, and understand what drives repeat business. Guests simply scan a table QR code with their phones.

| For restaurant owners | For diners |
| --- | --- |
| Build an owned, consent-based guest list | Instant access without an app download |
| Encourage repeat visits with welcome rewards | Discover dishes through a conversational menu |
| Collect feedback and encourage genuine reviews | Browse a classic menu and order from the table |
| Track loyalty, referrals and redemption over time | Receive relevant offers and birthday rewards |

## Experience the guest journey

1. **Scan** — open a restaurant's table-specific QR link.
2. **Claim or skip** — see a free-appetizer offer, or go straight to the menu.
3. **Discover** — ask about dishes or dietary ingredients, or browse the classic menu.
4. **Order** — choose dine-in, order ahead, takeout or delivery, add dishes to your cart and confirm through the payment preview.
5. **Share feedback** — leave an optional private note and find the restaurant's public review link.
6. **Return** — use a welcome reward on your next visit.

The public demo uses a sample restaurant called Grove. Use fictional details and verification code `246810`. Demo orders, rewards and feedback are simulated in your browser. UPI, card and cash options are simulated; no real payments or deliveries are dispatched. Menu answers are generated from a sample catalog.

## Product preview

<table>
<tr>
<td align="center"><strong>Guest welcome</strong><br><img src="docs/screens/phase-0/Guest-390.png" width="285" alt="Guest welcome and reward experience"></td>
<td align="center"><strong>Conversational menu</strong><br><img src="docs/screens/phase-2/menu-chat-390.png" width="285" alt="Menu chat with dish suggestions and ingredient guidance"></td>
<td align="center"><strong>Owner workspace concept</strong><br><img src="docs/screens/phase-0/Dashboard-390.png" width="285" alt="Early restaurant dashboard design preview"></td>
</tr>
</table>

## Product capabilities

| Capability | Status |
| --- | --- |
| Table-specific guest link and reward offer | Demo available |
| Guest signup, consent, sample verification and 14-day reward | Demo available |
| Classic menu, catalog-based conversational menu and cart | Demo available |
| Menu, chat and order server endpoints with database-priced checkout | Implemented in server-backed app |
| Advance ordering, takeout and delivery scheduling | Demo available |
| UPI QR, sample card, cash and waiter request | Demo available |
| In-app welcome and birthday reminders, feedback | Demo available |
| Owner onboarding, menu import, printable QR codes and staff tools | Planned |
| Live order board, reward redemption, guest export | Planned |
| Scheduled marketing, referrals, points and weekly owner results | Planned |
| POS, payments, WhatsApp and multi-location management | Future expansion |

## Business model

GuestLoop is designed for independent restaurants and small restaurant groups. The proposed subscription model charges per location, with tiers for ordering and rewards, automated retention, and advanced multi-location tools.

The first pilot will measure scan-to-signup conversion, reward redemption, repeat visits, review volume and referrals. These results will guide pricing and expansion.

## Technology and source

- Next.js, TypeScript, React, Tailwind CSS and Motion for the guest experience.
- PostgreSQL and row-level tenant isolation; embedded PGlite for local development.
- Catalog-grounded menu responses with optional server-side model integration.
- Vitest, Playwright and GitHub Actions.

| File | Purpose |
| --- | --- |
| [app/page.tsx](app/page.tsx) | Main guest demo UI, rewards, menu, cart and feedback |
| [app/order-options.tsx](app/order-options.tsx) | Order types, scheduling, delivery and payment controls |
| [app/menu.ts](app/menu.ts) | Sample menu and catalog-based responses |
| [app/globals.css](app/globals.css) | Styling and mobile interface |
| [app/api](app/api) | Server-side catalog, chat and checkout |
| [db](db) | Database migrations and seed data |
| [docs/phase-2.md](docs/phase-2.md) | Server setup and verified phase-two work |
| [.github/workflows/pages.yml](.github/workflows/pages.yml) | Public demo deployment |

## Run locally

Use Node.js 24.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000/?table=02`. The local server uses a seeded embedded database; see [server hosting instructions](docs/phase-2.md) for external PostgreSQL and optional AI configuration.

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

GitHub Pages builds an independent sample-only static export on pushes to main. The production server build retains its API routes and database integration.

## Project status

GuestLoop is an early-stage product with an interactive guest experience and server-backed menu and ordering foundations. Restaurant onboarding, live messaging, owner operations and pilot validation remain upcoming milestones.

**Built by Atharv Tamboli.**
