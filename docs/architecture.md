# Coffee Hub — Architecture

This document explains how the implemented system is put together, why the main decisions were made, and how to operate it. It is the companion to [`docs/design-review.md`](design-review.md) (requirements and model corrections) and [`docs/qa-report.md`](qa-report.md) (verification evidence).

![Application architecture](diagrams/architecture.png)

---

## 1. Context and constraints

Coffee Hub is a server-rendered web application with four external concerns:

| Concern         | Implementation                                                                          |
| --------------- | --------------------------------------------------------------------------------------- |
| Browser         | Modern responsive browser; React hydrates only interactive islands                      |
| Payment gateway | `chargeCard()` abstraction with a deterministic sandbox adapter                         |
| Email           | Console/outbox transport in development; replaceable provider interface                 |
| Database        | Neon PostgreSQL (pooled `DATABASE_URL` for the app; direct `DIRECT_URL` for Prisma CLI) |

Constraints carried from the SRS:

- English UI in version 1.0.
- Rule-based wizard, no ML.
- Card data is handled by the gateway abstraction and never stored.
- RBAC for Guests, Customers and Admins.
- 2-second page budget and sub-second wizard result under normal load.

---

## 2. Runtime and rendering model

- **Next.js 16 App Router**, React 19 Server Components by default.
- **Route groups**
  - `src/app/(store)/` — public storefront plus customer account pages. Shares the store header/footer and the mobile drawer.
  - `src/app/admin/` — separate admin shell with a dark sidebar; guarded by `requireAdmin()`.
- **Client islands** — only components that need state or browser APIs: mobile navigation, cart quantity controls, wizard, filters, comparison picker, flavor wheel explorer, purchase form, review form, admin forms.
- **Server Actions** — all mutations. They run on the server, receive `FormData`, validate with Zod, check auth, write to Prisma, and revalidate affected paths.
- **Route handlers** — the PDF export route is the only custom handler; it streams a generated PDF with the correct content type and authorization checks.

Server-first rendering keeps the JavaScript payload small and means catalog pages can query Prisma directly without an internal API hop.

---

## 3. Request and mutation lifecycle

1. A Server Component reads the session (`getSession()`) and, where required, the current user (`getCurrentUser()`).
2. Guards redirect before data is rendered:
   - `/account/*` → `requireUser()` → `/login?next=…`
   - `/admin/*` → `requireAdmin()` → `/login?next=…` or `/forbidden`
3. Data is loaded through focused Prisma queries (`src/lib/catalog.ts`, `src/lib/orders.ts`, `src/lib/profiles.ts`, `src/lib/admin.ts`).
4. Forms post to Server Actions. Each action:
   - parses with a Zod schema from `src/lib/validation.ts`;
   - re-checks the user **and account status** against the database;
   - enforces domain rules (pricing, transitions, ownership);
   - performs writes in a transaction when several rows must stay consistent;
   - writes notifications/order events and sends email where appropriate;
   - revalidates the affected paths and redirects with a small status flag (for example `?saved=1`, `?updated=CONFIRMED`).

A direct POST to an action does not bypass the guards: the UI is not the security boundary.

---

## 4. Authentication and authorization

### Session

- `src/lib/session.ts` signs an HS256 JWT with `jose` using `AUTH_SECRET`.
- The token carries `sub` (user id), `role`, `name`, and a 7-day expiry.
- It is stored in the `ch_session` cookie: `httpOnly`, `sameSite=lax`, `secure` in production, `path=/`.
- `getSession()` verifies the signature and shape; `getCurrentUser()` then loads the user from the database and rejects missing or `SUSPENDED` accounts. A stolen token for a suspended account stops working immediately.

### Passwords

- `bcryptjs`, cost factor 12.
- Login always compares against a dummy hash when the email is unknown, avoiding a user-enumeration timing difference.
- Password reset tokens are random 32-byte values; only a SHA-256 hash is stored, with an expiry and one-time `usedAt` marker.
- Reset and login are rate-limited.

### Roles

| Role     | Capabilities                                                                                                   |
| -------- | -------------------------------------------------------------------------------------------------------------- |
| Guest    | Browse catalog/encyclopedia, use wizard, keep a device cart, register/login                                    |
| Customer | Guest capabilities + checkout, orders, cancellation window, profiles, reviews, notifications, account settings |
| Admin    | Customer storefront access + `/admin` dashboard, CRUD, fulfilment, customer status, reports                    |

Admin actions enforce additional invariants:

- cannot suspend themselves or another admin;
- cannot move an order to a fulfilment state without a `PAID` payment;
- cannot delete entities referenced by orders, products or history (reference-safe delete instead of cascading destruction).

---

## 5. Cart and checkout

### Guest carts

- A guest receives an httpOnly `ch_cart` cookie containing a random token.
- The token maps to a `Cart` row with `userId = null`; lines live in `CartItem` with product, weight, grind, roast and quantity.
- On login/registration, `mergeGuestCartOnLogin()` folds the guest cart into the user's cart and deletes the guest cart.
- Prices are never trusted from the client: `toCartView()` reprices from the current product row.

### Checkout

```text
validate session + Zod
  → reprice cart from catalog
  → create Order(PENDING) + OrderItems (snapshots) + Payment(PENDING) in a transaction
  → chargeCard(total, card)          // card fields only in memory
  → success: Payment=PAID, order stays PENDING, event, notify, clear cart
  → failure: Payment=FAILED, Order=PAYMENT_FAILED, event, redirect to retry
```

- Order creation before the gateway call means a network failure cannot lose the cart or create an untracked charge.
- Retry updates the same order/payment pair; it does not create a duplicate order.
- Order items snapshot product name, origin country, unit price, quantity and options. Later catalog edits never rewrite history.
- A paid order stays `PENDING` until an admin confirms it, matching FR-23.
- Customer cancellation is allowed only in `PENDING` or `CONFIRMED`; cancelling a paid order marks the payment `REFUNDED`.

See the sequence diagram: [`diagrams/checkout-sequence.png`](diagrams/checkout-sequence.png).

---

## 6. Brew wizard

The wizard is deliberately simple and explainable:

- The questions are brewing method, drink style (`BLACK` / `WITH_MILK`), and flavor preference (`FRUITY_ACIDIC` / `CLASSIC`).
- `WizardRule` has a unique constraint on `(brewMethodId, drinkStyle, flavorPref)`.
- `findWizardRule()` performs an exact match; there is no scoring, fallback or ML.
- Each rule stores origin, optional product, roast, grind and a customer-facing rationale, editable in `/admin/wizard`.
- The result page shows the recommendation, the rationale, and an add-to-cart form pre-selected with the rule's origin/product, roast and grind.

Because the lookup is a single indexed row, the result is effectively instantaneous after submission.

---

## 7. Coffee Hub content

- Origins, flavor categories, flavor notes, brewing methods and wizard rules are normalized tables.
- Products and origins share flavor notes through join tables, so the flavor wheel can show “coffees matching this note” without duplicated strings.
- Editorial blocks (`ContentBlock`) are addressed by stable keys and rendered on `/learn`, `/coffee-hub` and `/about`. Admins can edit titles/bodies/ordering; keys are immutable to protect public routes.
- The comparison page compares any selection of origins on acidity, body, region and flavor notes.
- The flavor wheel is driven by the same data, not a hard-coded graphic.

---

## 8. Reporting and PDF

- Report types: `SALES`, `ORDERS`, `CUSTOMERS`.
- `src/lib/reports.ts` builds a typed snapshot (`ReportData` union) over a bounded date range (≤ 366 days) and stores it in `Report.dataJson`.
- Stored snapshots are immutable: later orders do not change an old report.
- The detail page renders the appropriate union member.
- `/admin/reports/[id]/pdf` uses PDFKit in the Node runtime, streams `application/pdf`, and checks authentication and admin role before rendering.
- PDF output includes totals, status/customer/product tables and a page footer with the report title and page count.

---

## 9. Data layer and portability

- `prisma/schema.prisma` is the single source of truth and targets PostgreSQL (Neon serverless Postgres).
- `DATABASE_URL` is the pooled connection used by the app at runtime; `DIRECT_URL` is the direct connection used by Prisma CLI commands (`db push`, migrations). Local development uses a Neon `dev` branch; Vercel Production uses the `main` branch.
- Money is stored as integer cents (`pricePer250gCents`, `subtotalCents`, `shippingCents`, `totalCents`, `lineTotalCents`, `amountCents`).
- Indexes cover foreign keys, order status/date, product availability/roast and user-scoped lists.
- Reference actions use `onDelete: Restrict` where history must survive and `Cascade` where child rows are owned (cart items, order items, events).
- Deletion helpers count references first and return a friendly error banner rather than relying on a database exception.

---

## 10. Performance design

- Server Components query Prisma directly; no internal REST round trip.
- The catalog query filters and paginates in SQL; only the current page is rendered.
- `next/font` self-hosts Fraunces and Manrope; no render-blocking third-party fonts.
- Product imagery is CSS/SVG artwork with small remote-image support (Unsplash allowed in `next.config.ts`).
- The wizard is an exact indexed lookup, meeting NFR-02 by a wide margin.
- Cart and totals are computed in memory from one query with included product rows.
- Reports are bounded and generated on demand; PDF generation is per-request and streamed.
- `optimizePackageImports` is enabled for `lucide-react`.

Measured local production smoke checks: all public and admin pages returned 200; dynamic pages typically rendered in well under 200 ms after warm-up on the development machine. This is not a load test; NFR-01/NFR-03 should be validated against the deployment target.

---

## 11. Security controls

| Control                            | Where                                                                                           |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| Password hashing (bcrypt, cost 12) | `actions/auth.ts`, `actions/account.ts`                                                         |
| Session signing/verification       | `lib/session.ts`                                                                                |
| DB-backed role/status checks       | `lib/auth.ts`, layouts, every protected action                                                  |
| Input validation                   | `lib/validation.ts` (Zod)                                                                       |
| Rate limiting                      | `lib/rate-limit.ts` (login, register, password reset)                                           |
| Safe redirects                     | `lib/utils.ts` (`safeRedirectPath`)                                                             |
| Security headers                   | `next.config.ts` (nosniff, frame deny, referrer policy, permissions policy, HSTS in production) |
| No card persistence/logging        | `lib/payment.ts`; verification in `docs/qa-report.md`                                           |
| Reference-safe deletes             | admin catalog actions                                                                           |
| Ownership checks                   | order, profile, review and notification actions                                                 |
| HTTP-only cookies                  | session and guest cart                                                                          |

Deployment must add TLS. Cookies are marked `Secure` in production, and HSTS is sent in production; serving over plain HTTP will make login fail by design.

---

## 12. Operations

### Environment

| Variable           | Purpose                                                   |
| ------------------ | --------------------------------------------------------- |
| `DATABASE_URL`     | Neon pooled PostgreSQL connection string used by the app  |
| `DIRECT_URL`       | Neon direct connection string used by Prisma CLI commands |
| `AUTH_SECRET`      | JWT signing secret (32+ random bytes)                     |
| `APP_URL`          | Public URL used in emails/reset links                     |
| `PAYMENT_PROVIDER` | `sandbox` by default                                      |
| `CURRENCY`         | ISO currency, default `USD`                               |
| `MAIL_OUTBOX`      | `true` to write `.eml` files under `.data/outbox` (local) |

Health endpoint: `GET /api/health` runs `SELECT 1` against PostgreSQL and returns `{ ok: true, db: "up" }` (200) or `{ ok: false, db: "down" }` (503) without exposing secrets or stack traces.

### Backup (NFR-14)

- **Neon:** use a manual branch snapshot before demos/submission and `pg_dump` for an off-site export. Neon Free includes a 6-hour restore window and one manual snapshot; schedule regular exports if the project requires daily backups.
- Retain and encrypt backups off-site, test a restore before relying on it, and remember the application does not schedule backups itself.

### Email

`src/lib/mailer.ts` logs messages and optionally writes `.eml` files to `.data/outbox` for local inspection. Set `MAIL_OUTBOX=false` on Vercel, where the filesystem is ephemeral. Replace its transport with a provider (SES, Postmark, Resend, SMTP) before launch. Order notifications are also persisted in the `Notification` table, so customers see them in-app even if email fails.

### Payment

`chargeCard()` is the seam. A real integration should use hosted fields or tokenization so raw card data never reaches the Coffee Hub server. Keep the same `PaymentOutcome` contract, then store only provider reference, masked method, amount, status and failure reason.

### Scaling notes

- The in-memory rate limiter is per process; use Redis for multi-instance/serverless deployments.
- The application is stateless apart from PostgreSQL; Vercel runs it in the Node.js runtime and Neon handles connection pooling via the `-pooler` hostname.
- Reports are synchronous; move to a background job if ranges or datasets grow.
- Add structured request logging that explicitly excludes card fields and passwords.

---

## 13. Testing strategy

- **Unit tests** (`tests/`): pure functions where mistakes are expensive — pricing, order state, wizard matching, payment validation, Zod schemas.
- **Type checking** (`npm run typecheck`) and **lint** (`npm run lint`) gate the build.
- **Manual end-to-end QA**: customer registration/login, cart merge, checkout approval and decline/retry, admin transitions, suspension, CRUD, report/PDF, card-data absence. See [`qa-report.md`](qa-report.md).
- **Production build**: `npm run build` completes with all routes compiled; `npm start` smoke-tested route-by-route.

Future automated coverage would add Playwright journeys for the checkout and admin flows, and a PostgreSQL-backed integration suite for transactions.
