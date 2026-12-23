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

| Layer          | Choice                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| Framework      | Next.js 16.5 (App Router, Server Components, Server Actions)               |
| UI             | React 19.3, Tailwind CSS 4.3, Fraunces + Manrope via `next/font`           |
| Language       | TypeScript 6 (strict)                                                      |
| Data           | Prisma 6.19 + Neon PostgreSQL (pooled `DATABASE_URL`, direct `DIRECT_URL`) |
| Auth           | `jose` HS256 JWT in an httpOnly cookie, `bcryptjs` hashing                 |
| Validation     | Zod 4                                                                      |
| PDF            | PDFKit (server-side, streamed from a route handler)                        |
| Tests          | Vitest 5 (54 unit tests)                                                   |
| Icons / toasts | lucide-react, sonner                                                       |

---

## Quick start

**Requirements:** Node.js 20.9+ (CI uses Node 22), npm 10+, and a free [Neon](https://console.neon.tech) PostgreSQL project.

1. Create a Neon project and keep the default `main` branch for production. Create a `dev` branch for local development.
2. Copy the **pooled** and **direct** connection strings for the `dev` branch:
   - `DATABASE_URL` — pooled connection (hostname contains `-pooler`), used by the app at runtime.
   - `DIRECT_URL` — direct connection (no `-pooler`), used by Prisma CLI commands.
3. Create the local environment file and fill in the values:

```bash
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
# Put the generated value in AUTH_SECRET. For local email files set MAIL_OUTBOX="true".
```

4. Install, create the schema on the `dev` branch, seed demo data, and start:

```bash
npm install
npm run db:push     # push the Prisma schema to the Neon dev branch
npm run db:seed     # demo users, catalog, orders, reviews, content, report
npm run dev         # http://localhost:3000
```

The app reads `.env` through `src/lib/env.ts`. `prisma/schema.prisma` uses `DATABASE_URL` at runtime and `DIRECT_URL` for Prisma CLI commands. Never commit `.env` or point local development at the production branch unless you are intentionally running a one-time production setup. The seed refuses to run when `NODE_ENV=production` unless `ALLOW_DESTRUCTIVE_SEED=true` is set explicitly.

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

| Command                           | Purpose                                            |
| --------------------------------- | -------------------------------------------------- |
| `npm run dev`                     | Development server (Turbopack)                     |
| `npm run build` / `npm start`     | Production build / production server               |
| `npm run vercel-build`            | Vercel build: `prisma generate && next build`      |
| `npm run lint`                    | ESLint (Next.js config)                            |
| `npm run typecheck`               | `tsc --noEmit`                                     |
| `npm run format:check`            | Prettier check                                     |
| `npm test` / `npm run test:watch` | Vitest run / watch mode                            |
| `npm run db:generate`             | Generate the Prisma client                         |
| `npm run db:push`                 | Push the Prisma schema (uses `DIRECT_URL`)         |
| `npm run db:seed`                 | Recreate demo data (destructive; production guard) |
| `npm run db:studio`               | Prisma Studio                                      |
| `./scripts/render-diagrams.sh`    | Re-render the UML diagrams to SVG/PNG              |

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
    api/health/         GET /api/health — database connectivity probe
  actions/              server actions, grouped by domain
  components/           store, admin and UI primitives
  lib/                  domain logic: auth, cart, pricing, orders, wizard,
                        validation, reports, notifications, payment, formatting
prisma/
  schema.prisma         single source of truth (PostgreSQL; DATABASE_URL + DIRECT_URL)
  seed.ts               deterministic demo data (destructive; production guard)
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

| Diagram                                        | Source                         | Preview                       |
| ---------------------------------------------- | ------------------------------ | ----------------------------- |
| Guest & customer use cases                     | `use-case-customer.puml`       | `use-case-customer.png`       |
| Administrator use cases                        | `use-case-admin.puml`          | `use-case-admin.png`          |
| Class diagram 1/2 — identity, catalog, wizard  | `class-diagram-1.puml`         | `class-diagram-1.png`         |
| Class diagram 2/2 — commerce, content, reports | `class-diagram-2.puml`         | `class-diagram-2.png`         |
| Object diagram — runtime snapshot              | `object-diagram.puml`          | `object-diagram.png`          |
| Component diagram — modules and interfaces     | `component-diagram.puml`       | `component-diagram.png`       |
| Entity–relationship diagram                    | `erd.mmd`                      | `erd.png`                     |
| Order state machine                            | `order-state.puml`             | `order-state.png`             |
| Payment state machine                          | `payment-state.puml`           | `payment-state.png`           |
| Checkout / payment sequence                    | `checkout-sequence.puml`       | `checkout-sequence.png`       |
| Brew wizard & profile sequence                 | `wizard-sequence.puml`         | `wizard-sequence.png`         |
| Activity — coffee wizard & profile             | `activity-coffee-wizard.puml`  | `activity-coffee-wizard.png`  |
| Activity — order, checkout & fulfillment       | `activity-order-checkout.puml` | `activity-order-checkout.png` |
| Application architecture                       | `architecture.puml`            | `architecture.png`            |

Modeling corrections are explained in [`docs/design-review.md`](docs/design-review.md). The supplied original diagrams are kept at the repository root for comparison, and the draw.io PNG exports are preserved in `docs/diagrams/`.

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
- Card data: never persisted or logged; verified by searching the database and server log after test payments.
- Page/wizard performance: server components and indexed queries; wizard resolution is an exact indexed lookup (well under 1 s locally). Wizard requests avoid runtime ML or external calls.
- Health check: `GET /api/health` runs `SELECT 1` against PostgreSQL and returns a minimal JSON status (no secrets or stack traces).
- Responsiveness: mobile drawer navigation, fluid grids, 44 px touch targets.
- Backups: use Neon branch snapshots/point-in-time restore and `pg_dump`; see the deployment section below.
- Accessibility: semantic landmarks, visible focus states, labelled controls, reduced-motion-friendly transitions.

---

## Testing and verification

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

All pass. CI runs the same checks (plus `npx prisma generate`) on every push and pull request targeting `main` using safe placeholder environment variables. The unit suite covers:

- pricing, weights, shipping threshold, quantity clamping;
- order transition whitelist, cancellation window, paid-payment guard;
- wizard exact-match behavior;
- Luhn/expiry checks and sandbox approval/decline outcomes;
- Zod schemas for registration, cart, checkout, cards, reviews, profiles, wizard, reports.

Manual verification covered the full customer journey (register/login → add to cart → checkout → declined payment → retry → paid order), admin transitions, customer suspension, CRUD deletes with reference protection, reports and PDF download. Details and evidence are in [`docs/qa-report.md`](docs/qa-report.md).

---

## Deployment — Vercel Hobby + Neon PostgreSQL

Recommended free production setup: **Vercel Hobby** hosts the Next.js app, and **Neon Free** provides PostgreSQL with pooled connections. Vercel Hobby is restricted to personal, non-commercial projects; a course/portfolio deployment qualifies. For commercial use, move to Vercel Pro or another host.

### 1. Create the Neon database

1. Sign in at [console.neon.tech](https://console.neon.tech) and create a project in a region close to your users.
2. Keep the default `main` branch for production. Create a separate `dev` branch for local development.
3. Copy two connection strings for each branch:
   - **Pooled** (hostname contains `-pooler`): set as `DATABASE_URL` for the application.
   - **Direct** (hostname has no `-pooler`): set as `DIRECT_URL` for Prisma CLI commands.

### 2. Configure local development (Neon `dev` branch)

```bash
cp .env.example .env
# DATABASE_URL=<dev branch pooled URL>
# DIRECT_URL=<dev branch direct URL>
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
# AUTH_SECRET=<generated value>
# APP_URL="http://localhost:3000"
# PAYMENT_PROVIDER="sandbox"
# CURRENCY="USD"
# MAIL_OUTBOX="true"   # optional local .eml outbox; use "false" on Vercel

npm install
npm run db:push        # create tables on the Neon dev branch
npm run db:seed        # load demo data on the dev branch
npm run dev
```

### 3. Create the production schema and seed once (Neon `main` branch)

Run these one-time commands from your machine against the empty Neon `main` branch, passing the **production** pooled and direct URLs:

```bash
DATABASE_URL="<main pooled URL>" DIRECT_URL="<main direct URL>" npm run db:push

# The seed deletes every row in every table. The guard below is deliberate:
# never add db:seed to build, postinstall, or vercel-build.
DATABASE_URL="<main pooled URL>" DIRECT_URL="<main direct URL>" \
  NODE_ENV=production ALLOW_DESTRUCTIVE_SEED=true npm run db:seed
```

The seed exits with an error when `NODE_ENV=production` unless `ALLOW_DESTRUCTIVE_SEED=true` is set. Do **not** store `ALLOW_DESTRUCTIVE_SEED` in Vercel environment variables and never run the seed from a build or install hook. The repository currently uses `prisma db push` because there is no migrations directory yet; when you adopt migrations, create them locally with `npm run db:migrate` and apply them to production with `npx prisma migrate deploy`.

### 4. Deploy on Vercel

1. Sign in to [Vercel](https://vercel.com) with GitHub and choose **Add New → Project**, then import `YoussefAshraf711/Coffee_Hub`. Select the **Hobby** plan.
2. Use the Next.js framework preset. Set the Build Command to `npm run vercel-build` (`prisma generate && next build`) if it is not detected automatically, keep Install Command as `npm ci`, and select Node.js **22.x** in Project Settings.
3. Add these Environment Variables in **Project Settings → Environment Variables**:
   - `DATABASE_URL` — Neon `main` branch **pooled** URL (Production scope).
   - `DIRECT_URL` — Neon `main` branch **direct** URL (Production scope).
   - `AUTH_SECRET` — a fresh 32+ character secret; do not reuse the local value.
   - `APP_URL` — `https://<project>.vercel.app` (or your custom domain); update it if Vercel assigns a different production URL.
   - `PAYMENT_PROVIDER` — `sandbox`.
   - `CURRENCY` — `USD`.
   - `MAIL_OUTBOX` — `false`.
   - For **Preview/Development** scopes, use the Neon `dev` branch URLs (keep production data out of previews).
4. Click **Deploy**. Every subsequent push to `main` deploys production; pull requests receive preview URLs. Never commit `.env` or add a SQLite/database file to Git.
5. Optional: add a custom domain in Vercel and update `APP_URL` to it.

### 5. Verify the deployment

1. Open `https://<project>.vercel.app/api/health` — it must return HTTP 200 and `{"ok":true,"db":"up"}`. If PostgreSQL is unreachable it returns HTTP 503 with `{"ok":false,"db":"down"}` and no error details.
2. Visit `/`, `/products`, `/coffee-hub`, `/wizard`, and `/login`; sign in with a seeded demo account.
3. Complete a sandbox checkout with `4242 4242 4242 4242`; confirm the order appears in `/account/orders` and that the order/payment totals are correct.
4. Sign in as admin (`admin@coffeehub.test`), open `/admin/reports`, generate a report, and download `/admin/reports/<id>/pdf`. Confirm HTTP 200, `Content-Type: application/pdf`, a valid PDF, and the footer/metadata.
5. Check that production responses include `Strict-Transport-Security` and that the session cookie is `Secure`, `HttpOnly`, and `SameSite=Lax`.
6. If `/api/health` reports `db: "down"`, compare the Vercel `DATABASE_URL` (must be the pooled URL) and `DIRECT_URL`, confirm the Neon branch is active, and redeploy after changing env vars.

---

## Operational checklist

1. **Secrets & environment.** Keep `.env`, `.env.local`, and `ALLOW_DESTRUCTIVE_SEED` out of Git and Vercel. Rotate `AUTH_SECRET` if it leaks; use a different secret per environment.
2. **TLS.** Vercel terminates HTTPS automatically. Cookies are `Secure` in production, and the app sends HSTS in production.
3. **Backups.** Before a demo or submission, take a Neon manual snapshot and/or `pg_dump` the production branch. Neon Free includes a 6-hour restore window and one manual snapshot; true daily automated backups (SRS NFR-14) need a scheduled export or a paid Neon plan. Store backups encrypted off-site and test a restore.
4. **Payment provider.** Replace the sandbox adapter in `src/lib/payment.ts` with a real gateway client. Keep card data out of the app using hosted fields/tokenization; the checkout action already treats the gateway as an external dependency.
5. **Email.** `src/lib/mailer.ts` writes to the server console and optionally `.data/outbox` in development. On Vercel set `MAIL_OUTBOX=false`; connect a transactional email provider before launch.
6. **Rate limiting.** The current limiter is in-memory and per process; use Redis (for example Upstash) or a gateway limiter for multi-instance production.
7. **Observability.** Ship application logs, monitor `/api/health`, alert on elevated 5xx responses and payment failures, and never log request bodies containing card fields.
8. **Dependencies.** `npm audit --omit=dev` reports four high-severity findings in Prisma CLI tooling (`deepmerge-ts`, `effect`). They are development/build-time only; the fix requires a breaking Prisma 7 upgrade, which is intentionally out of scope for this submission. Re-check before deploying.

---

## Known limitations / roadmap

- The payment gateway is a deterministic sandbox, not a live processor.
- PostgreSQL on Neon is used for both development and production; local SQLite is no longer supported by the Prisma schema.
- Email is console/outbox only; a real SMTP/provider integration is documented as a deployment step.
- The interface is English-only, per SRS §1.3. The data model and copy are ready for i18n in a later version.
- Saved profiles reorder a product, not a full custom blend; recipe notes are stored on the profile.
- Reports are generated synchronously (bounded to 366 days); a queue would be preferable for very large datasets.

---

## License

Course project — not licensed for commercial redistribution.
