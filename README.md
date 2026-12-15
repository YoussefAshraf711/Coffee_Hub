# Coffee Hub

A full-stack specialty-coffee storefront built as a software-engineering course project. Coffee Hub combines an interactive coffee encyclopedia, a rule-based brew wizard, saved customer profiles, a complete cart/checkout/order flow, and a role-protected admin panel with reports and PDF export.

The implementation follows the supplied SRS (`Coffee Hub – Software Requirements Specification (SRS).md`) and the reviewed UML model in [`docs/design-review.md`](docs/design-review.md). The UI is in English, responsive, and built around a warm cream / roasted-bean / copper visual language.

---

## Highlights

- **Storefront** — editorial homepage, catalog with search, origin/roast/flavor/price filters, sorting, pagination, product detail with weight, grind, roast and quantity selection.
- **Coffee Hub** — origins with acidity/body profiles, flavor-note tags, side-by-side origin comparison, normalized flavor wheel, roast and brewing guides.
- **Brew Wizard** — three questions (brewing tool, drink style, flavor direction) mapped by an exact database rule to origin, roast, grind and a customer-facing rationale. Recommendation renders instantly; no ML.
- **Accounts** — registration, login, forgot/reset password, profile settings, notifications, saved coffee profiles with one-click reorder, order history and cancellation.
- **Cart & checkout** — guest cart persisted in the database via an httpOnly cookie, merged on sign-in; live totals in integer cents; shipping rules; sandbox card gateway; failed-payment retry page.
- **Reviews** — one review per customer/product, allowed only after a paid purchase; verified badge and rating summary on product pages.
- **Admin** — dashboard KPIs, catalog/origin/flavor/brewing/content CRUD, wizard-rule editor, order fulfilment transitions, customer suspension, sales/orders/customers reports, downloadable PDF.
- **Security** — bcrypt passwords, JWT httpOnly session cookie, database-backed role/status checks, Zod validation, rate limiting, safe redirects, security headers, and no card data stored or logged.

---

## Stack

| Layer          | Choice                                                           |
| -------------- | ---------------------------------------------------------------- |
| Framework      | Next.js 16.5 (App Router, Server Components, Server Actions)     |
| UI             | React 19.3, Tailwind CSS 4.3, Fraunces + Manrope via `next/font` |
| Language       | TypeScript 6 (strict)                                            |
| Data           | Prisma 6.19 + SQLite (development) — portable to PostgreSQL      |
| Auth           | `jose` HS256 JWT in an httpOnly cookie, `bcryptjs` hashing       |
| Validation     | Zod 4                                                            |
| PDF            | PDFKit (server-side, streamed from a route handler)              |
| Tests          | Vitest 5 (54 unit tests)                                         |
| Icons / toasts | lucide-react, sonner                                             |

---

## Quick start

**Requirements:** Node.js 20.9+ (developed on Node 26), npm 10+.

```bash
npm install
cp .env.example .env
# Generate a real session secret:
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
# put it in AUTH_SECRET inside .env

npm run db:push     # create prisma/dev.db from the schema
npm run db:seed     # demo users, catalog, orders, reviews, content, report
npm run dev         # http://localhost:3000
```

The app reads `.env` through `src/lib/env.ts`. `DATABASE_URL="file:./dev.db"` is relative to the `prisma/` directory.

### Demo accounts

| Role          | Email                     | Password     |
| ------------- | ------------------------- | ------------ |
| Administrator | `admin@coffeehub.test`    | `Coffee123!` |
| Customer      | `customer@coffeehub.test` | `Coffee123!` |
| Customer      | `maya@coffeehub.test`     | `Coffee123!` |
| Customer      | `daniel@coffeehub.test`   | `Coffee123!` |
| Customer      | `sara@coffeehub.test`     | `Coffee123!` |

### Sandbox payment cards

| Card                  | Result                       |
| --------------------- | ---------------------------- |
| `4242 4242 4242 4242` | Approved                     |
| `4000 0000 0000 0002` | Declined by the issuing bank |

Any future expiry (`MM/YY`) and any 3–4 digit CVC is accepted. These are test values only; no real gateway is contacted.

---

## Scripts

| Command                           | Purpose                                |
| --------------------------------- | -------------------------------------- |
| `npm run dev`                     | Development server (Turbopack)         |
| `npm run build` / `npm start`     | Production build / production server   |
| `npm run lint`                    | ESLint (Next.js config)                |
| `npm run typecheck`               | `tsc --noEmit`                         |
| `npm test` / `npm run test:watch` | Vitest run / watch mode                |
| `npm run db:push`                 | Push the Prisma schema to the database |
| `npm run db:seed`                 | Recreate demo data (destructive)       |
| `npm run db:studio`               | Prisma Studio                          |
| `./scripts/render-diagrams.sh`    | Re-render the UML diagrams to SVG/PNG  |

---

## Project structure

```
src/
  app/
    (store)/            public + customer routes (shared header/footer)
      products/         catalog and product detail
      coffee-hub/       encyclopedia, comparison, origin pages
      wizard/           brew wizard
      cart/ checkout/   cart and payment flow
      account/          overview, orders, profiles, notifications, settings
    admin/              role-protected admin panel (own shell)
    api/                (none required; server actions handle mutations)
  actions/              server actions, grouped by domain
  components/           store, admin and UI primitives
  lib/                  domain logic: auth, cart, pricing, orders, wizard,
                        validation, reports, notifications, payment, formatting
prisma/
  schema.prisma         single source of truth for the data model
  seed.ts               deterministic demo data
docs/
  architecture.md       components, request flow, security, operations
  design-review.md      SRS and UML review, corrections and traceability
  qa-report.md          verification evidence
  diagrams/             editable PlantUML/Mermaid sources + SVG/PNG exports
tests/                  pricing, order state, wizard, payment, validation
```

---

## Architecture in one minute

- **Server-first rendering.** Public, account and admin pages are React Server Components. Client components are limited to interactive pieces (menus, wizard, filters, forms).
- **Server Actions for mutations.** Every action validates input with Zod, re-checks the session and role in the database, updates data inside a Prisma transaction where consistency matters, writes domain events/notifications, then revalidates affected paths.
- **Guards in layouts and actions.** `/account/*` calls `requireUser()`; `/admin/*` calls `requireAdmin()`. Suspended accounts fail `getCurrentUser()` immediately. Route-level redirects are backed by action-level checks, so a direct POST cannot bypass the UI.
- **Money is integer cents.** Prices are stored per 250 g and scaled linearly for 250/500/1000 g bags. $5 flat shipping, free over $60. No floating-point totals.
- **Order consistency.** The order is written before the gateway call so a network failure never loses the cart. A paid payment is required before any fulfilment transition; failed payments can be retried on the same order. Cancelling a paid order marks the payment refunded.
- **No card data persistence.** Card fields are validated and passed to `chargeCard()` in memory, then discarded. The database stores only the masked method (`card ···· 4242`), provider, status, amount, reference and failure reason.

See [`docs/architecture.md`](docs/architecture.md) for the full component view, request lifecycle, and deployment notes.

---

## Data model and diagrams

The Prisma schema is the authoritative model. Corrected diagrams (sources and exports) live in [`docs/diagrams/`](docs/diagrams):

| Diagram                                        | Source                   | Preview                 |
| ---------------------------------------------- | ------------------------ | ----------------------- |
| Guest & customer use cases                     | `use-case-customer.puml` | `use-case-customer.png` |
| Administrator use cases                        | `use-case-admin.puml`    | `use-case-admin.png`    |
| Class diagram 1/2 — identity, catalog, wizard  | `class-diagram-1.puml`   | `class-diagram-1.png`   |
| Class diagram 2/2 — commerce, content, reports | `class-diagram-2.puml`   | `class-diagram-2.png`   |
| Entity–relationship diagram                    | `erd.mmd`                | `erd.png`               |
| Order state machine                            | `order-state.puml`       | `order-state.png`       |
| Payment state machine                          | `payment-state.puml`     | `payment-state.png`     |
| Checkout / payment sequence                    | `checkout-sequence.puml` | `checkout-sequence.png` |
| Application architecture                       | `architecture.puml`      | `architecture.png`      |

Modeling corrections are explained in [`docs/design-review.md`](docs/design-review.md). The supplied original diagrams are kept at the repository root for comparison.

---

## Requirements coverage

A complete FR-by-FR traceability table is in [`docs/design-review.md`](docs/design-review.md). Summary:

| SRS area                  | Status      | Main implementation                                                     |
| ------------------------- | ----------- | ----------------------------------------------------------------------- |
| FR-01…04 User management  | Implemented | `actions/auth.ts`, `actions/account.ts`, `account/settings`             |
| FR-05…09 Coffee Hub       | Implemented | `coffee-hub/*`, `flavor-wheel`, `learn`, origin/flavor data             |
| FR-10…15 Wizard           | Implemented | `wizard`, `lib/wizard.ts`, `WizardRule`, admin rule editor              |
| FR-16…20 Store & cart     | Implemented | `products/*`, `cart`, `lib/pricing.ts`, `lib/cart.ts`                   |
| FR-21…26 Orders & payment | Implemented | `checkout`, `actions/orders.ts`, `lib/payment.ts`, `lib/order-state.ts` |
| FR-27…30 Profiles         | Implemented | `account/profiles`, `actions/profiles.ts`                               |
| FR-31…32 Reviews          | Implemented | product page, `actions/reviews.ts`, verified purchase check             |
| FR-33…39 Admin            | Implemented | `app/admin/*`, `actions/admin-*.ts`, `lib/reports.ts`                   |

**NFR notes**

- Passwords: bcrypt, cost 12; never returned by any query.
- HTTPS: session and cart cookies are `Secure` in production; deploy behind TLS. HSTS is added in production.
- RBAC: server-side role + account-status checks on every protected page and action.
- Card data: never persisted or logged; verified by searching the SQLite file and server log after test payments.
- Page/wizard performance: server components and indexed queries; wizard resolution is an exact indexed lookup (well under 1 s locally).
- Responsiveness: mobile drawer navigation, fluid grids, 44 px touch targets.
- Backups: `prisma/dev.db` can be copied with SQLite's backup API; see the production checklist below.
- Accessibility: semantic landmarks, visible focus states, labelled controls, reduced-motion-friendly transitions.

---

## Testing and verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

All pass. The unit suite covers:

- pricing, weights, shipping threshold, quantity clamping;
- order transition whitelist, cancellation window, paid-payment guard;
- wizard exact-match behavior;
- Luhn/expiry checks and sandbox approval/decline outcomes;
- Zod schemas for registration, cart, checkout, cards, reviews, profiles, wizard, reports.

Manual verification covered the full customer journey (register/login → add to cart → checkout → declined payment → retry → paid order), admin transitions, customer suspension, CRUD deletes with reference protection, reports and PDF download. Details and evidence are in [`docs/qa-report.md`](docs/qa-report.md).

---

## Production checklist

1. **Secrets & environment.** Set `AUTH_SECRET` to at least 32 random bytes, set `APP_URL` to the public HTTPS URL, and keep `.env` out of version control.
2. **Database.** For PostgreSQL: change the Prisma datasource provider, restore the `DATABASE_URL`, run `prisma migrate deploy` (generate a migration first), then seed or import data. SQLite is suitable for the course demo, not a multi-instance deployment.
3. **TLS.** Terminate HTTPS at a reverse proxy (Caddy, Nginx, or a platform load balancer). Cookies are `Secure` in production. The app also sends HSTS in production.
4. **Backups.** Schedule a daily backup (SRS NFR-14). For SQLite use `sqlite3 prisma/dev.db ".backup 'backup.db'"` or copy the file during a quiet window; for PostgreSQL use `pg_dump`. Store encrypted off-site and test restores.
5. **Payment provider.** Replace the sandbox adapter in `src/lib/payment.ts` with a real gateway client. Keep card data out of the app: use the provider's hosted fields/tokenization. The checkout action already treats the gateway as an external dependency.
6. **Email.** `src/lib/mailer.ts` writes to the server console and optionally `.data/outbox` in development. Connect a transactional email provider before launch.
7. **Rate limiting.** The current limiter is in-memory. Use Redis or a gateway limiter for multiple app instances.
8. **Observability.** Ship application logs, monitor failed payment rates, and alert on 5xx responses. Never log request bodies containing card fields.
9. **Dependencies.** `npm audit --omit=dev` reports four high-severity findings in Prisma CLI tooling (`deepmerge-ts`, `effect`). They are development/build-time only; the upstream fix is a breaking Prisma 7 upgrade, which is intentionally out of scope for this submission. Re-check before deploying.

---

## Known limitations / roadmap

- The payment gateway is a deterministic sandbox, not a live processor.
- SQLite is used for zero-setup local development; PostgreSQL is the intended production database.
- Email is console/outbox only; a real SMTP/provider integration is documented as a deployment step.
- The interface is English-only, per SRS §1.3. The data model and copy are ready for i18n in a later version.
- Saved profiles reorder a product, not a full custom blend; recipe notes are stored on the profile.
- Reports are generated synchronously (bounded to 366 days); a queue would be preferable for very large datasets.

---

## License

Course project — not licensed for commercial redistribution.
