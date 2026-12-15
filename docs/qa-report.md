# Coffee Hub — QA Report

Date: 14–15 December 2026
Environment: Node.js 26.13.1, npm 11.20, Linux, Next.js 16.5.1 production build and development server.

This report records the verification performed before submission. The demo database was reseeded after testing, so the local `prisma/dev.db` is back to its documented seed state. Record, order and report identifiers below refer to the QA database as it existed during testing; a fresh seed numbers them from 1.

---

## 1. Static and automated checks

| Check             | Command            | Result                                                                        |
| ----------------- | ------------------ | ----------------------------------------------------------------------------- |
| TypeScript        | `npx tsc --noEmit` | Pass — no diagnostics                                                         |
| ESLint            | `npm run lint`     | Pass — no errors or warnings                                                  |
| Unit tests        | `npm test`         | Pass — 5 files, 54 tests                                                      |
| Production build  | `npm run build`    | Pass — compiled, type-checked, page data collected, 23 static pages generated |
| Production server | `npm start`        | Starts and serves all routes                                                  |

### Unit test coverage

| File                        | Focus                                                                                              |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `tests/pricing.test.ts`     | Weight scaling, rounding, quantity bounds, shipping threshold, totals                              |
| `tests/order-state.test.ts` | Transition whitelist, paid-payment guard, cancellation window, terminal states                     |
| `tests/wizard.test.ts`      | Exact three-key matching, partial/invalid answers                                                  |
| `tests/payment.test.ts`     | Luhn, expiry boundary, sandbox approve/decline, no card leakage                                    |
| `tests/validation.test.ts`  | Registration, password reset/change, cart, checkout, card, review, profile, wizard, report schemas |

---

## 2. Route smoke test (production build)

Authenticated admin requests used a valid `ch_session` cookie. Unauthenticated requests were checked separately.

### Public and customer routes

| Route                               | Status      |
| ----------------------------------- | ----------- |
| `/`                                 | 200         |
| `/products`                         | 200         |
| `/products/yirgacheffe-bloom`       | 200         |
| `/coffee-hub`                       | 200         |
| `/coffee-hub/compare`               | 200         |
| `/coffee-hub/origins/ethiopia`      | 200         |
| `/flavor-wheel`                     | 200         |
| `/wizard`                           | 200         |
| `/learn`                            | 200         |
| `/about`                            | 200         |
| `/login`                            | 200         |
| `/register`                         | 200         |
| `/forgot-password`                  | 200         |
| `/reset-password`                   | 200         |
| `/cart`                             | 200         |
| `/checkout` (unauthenticated)       | 307 → login |
| `/account` (unauthenticated)        | 307 → login |
| `/account/orders` (unauthenticated) | 307 → login |

### Admin routes (authenticated)

| Route                         | Status                 |
| ----------------------------- | ---------------------- |
| `/admin`                      | 200                    |
| `/admin/orders`               | 200                    |
| `/admin/orders/CH-2026-00006` | 200                    |
| `/admin/products`             | 200                    |
| `/admin/products/new`         | 200                    |
| `/admin/products/13/edit`     | 200                    |
| `/admin/origins`              | 200                    |
| `/admin/flavor`               | 200                    |
| `/admin/brewing`              | 200                    |
| `/admin/brewing/new`          | 200                    |
| `/admin/wizard`               | 200                    |
| `/admin/content`              | 200                    |
| `/admin/content/11/edit`      | 200                    |
| `/admin/customers`            | 200                    |
| `/admin/customers/7`          | 200                    |
| `/admin/reports`              | 200                    |
| `/admin/reports/3`            | 200                    |
| `/admin/reports/3/pdf`        | 200, `application/pdf` |

| Check                          | Result                          |
| ------------------------------ | ------------------------------- |
| Unauthenticated `/admin`       | 307 → login                     |
| Customer session on `/admin`   | 307/forbidden path (role guard) |
| Unknown admin order/report ids | 404 (not a crash)               |

---

## 3. End-to-end scenarios

### 3.1 Customer checkout — approved payment

1. Signed in as `customer@coffeehub.test`.
2. Added Yirgacheffe Bloom, 500 g, whole bean, light roast.
3. Cart showed the line, subtotal, $5 shipping and $53 total.
4. Checkout prefilled the saved address; submitted `4242 4242 4242 4242`, future expiry, CVC.
5. Order page showed `PENDING`, payment `PAID`, the order number, item snapshot and event timeline.
6. Order confirmation email was printed by the development mailer.

Result: **pass**.

### 3.2 Customer checkout — declined payment and retry

1. Added Cerrado Chocolate, 250 g.
2. Submitted `4000 0000 0000 0002`.
3. Redirected to `/checkout/payment/{orderNumber}?failed=1`; page showed “The card was declined by the issuing bank.”
4. Retried with `4242 4242 4242 4242` on the same order.
5. Order became `PENDING` with payment `PAID`; no duplicate order was created.

Result: **pass**.

### 3.3 Card-data handling

After both payments:

```bash
grep -a -c "4242424242424242" prisma/dev.db   # 0
grep -a -c "4000000000000002" prisma/dev.db   # 0
grep -a -c "4242424242424242" /tmp/opencode/prod.log  # 0
```

The database stores only the masked method (`card ···· 4242`), provider, reference, status and amount.

Result: **pass**.

### 3.4 Admin order fulfilment

- Opened `CH-2026-00006` (paid, pending).
- “Move to Confirmed” succeeded; banner confirmed the customer was notified by email and in-app.
- Order history gained a `CONFIRMED` event.
- The UI offered only valid next transitions.
- The paid-payment guard is enforced server-side (covered by unit tests and action code).

Result: **pass**.

### 3.5 Admin catalog CRUD

- Created “Test Roast Delete Me” with a unique slug, origin, price and description.
- Redirected to the edit page with “Product created”; storefront revalidated.
- Saved an edit; “Changes saved” banner shown.
- Deleted the product after confirming the dialog; returned to the list with “Product deleted”.
- Attempted to delete Ethiopia (referenced by products and wizard rules): blocked with “This origin still has products or wizard rules. Reassign them before deleting it.”

Result: **pass**.

### 3.6 Content and wizard rules

- Opened `/admin/content/11/edit`, saved without changes; “Content saved and the public pages revalidated.”
- Submitted a wizard rule from `/admin/wizard`; “Wizard rule updated. The change is live…” banner shown.

Result: **pass**.

### 3.7 Customer suspension

- Opened Sara Haddad’s admin customer record.
- Suspended: status changed to `SUSPENDED`, button changed to “Reactivate account”, notification count increased.
- Reactivated: status returned to `ACTIVE`, button changed back to “Suspend account”.

Result: **pass**.

### 3.8 Reports and PDF

- Generated a `CUSTOMERS` report for the last 30 days.
- Report detail rendered totals, top customers and new customers.
- Downloaded `/admin/reports/3/pdf`: `PDF document, version 1.3`, 1 page, correct title/content.
- Verified a sales report PDF and footer text.

Result: **pass**.

---

## 4. Responsive and UI checks

- Storefront, catalog, product, cart, checkout, account and admin pages were exercised at the in-app browser’s tablet-width viewport.
- Mobile drawer opens/closes, closes on route change, traps body scroll and supports Escape.
- Product options, quantity steppers, filters, comparison picker, flavor wheel and wizard were exercised interactively.
- Admin tables collapse into readable cards/scrollable regions; destructive actions require confirmation.
- Focus states and labelled form controls are present; forms show inline errors and status banners.

Formal Lighthouse/axe runs were not part of this course submission; they are recommended before production.

---

## 5. Known warnings and non-blocking issues

| Item                                                             | Assessment                                                                                                                                                                                   |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `prisma:warn Prisma failed to detect the libssl/openssl version` | Prisma 6 engine warning on this Linux image; queries work normally. Install OpenSSL or use a supported runtime in production.                                                                |
| Prisma 7 seed-config deprecation                                 | The `prisma.seed` key in `package.json` is the Prisma 6 convention. Harmless on 6.19.3; migrate when upgrading.                                                                              |
| `npm audit --omit=dev` — 4 high                                  | Findings are in Prisma CLI tooling (`deepmerge-ts`, `effect`), used at build time. The available fix is a breaking Prisma 7 upgrade, intentionally out of scope. Re-check before deployment. |
| In-memory rate limiter                                           | Per-process only; replace with Redis for multi-instance production.                                                                                                                          |
| Development mailer                                               | Console/outbox only; connect a real provider before launch.                                                                                                                                  |
| No automated browser suite                                       | Checkout/admin flows were manually verified; Playwright coverage is the next test investment.                                                                                                |

---

## 6. Definition of done

- [x] All SRS functional requirements implemented or documented as operational.
- [x] RBAC and suspended-account enforcement on pages and actions.
- [x] Hashed passwords, secure session cookie, security headers, HSTS in production.
- [x] No card data stored or logged; masked method + gateway reference only.
- [x] Order/payment consistency, retry path and paid-payment guard.
- [x] Admin CRUD, fulfilment, suspension, reports and PDF.
- [x] Responsive storefront and admin UI.
- [x] Unit tests, lint, typecheck and production build pass.
- [x] Corrected UML sources and exports, SRS review, architecture and QA documentation.
- [x] Demo database reseeded to a clean state.
