# Coffee Hub — Requirements and UML Review

This review compares the supplied SRS and UML diagrams with the implemented system. It records what was changed, why, and how each requirement is satisfied. The corrected diagrams are in [`docs/diagrams/`](diagrams/); the original supplied diagrams remain at the repository root for comparison.

---

## 1. Executive summary

The supplied SRS is a solid course-level baseline: it identifies the right actors, modules and non-functional themes. The implementation follows it, with a small number of clarifications where the original wording was ambiguous or under-specified:

- the order/payment state semantics around failed payments;
- the exact composition of a saved coffee profile;
- the reporting types and the meaning of “verified” reviews;
- measurable acceptance details for passwords, rate limits and backups.

The supplied UML is less precise than the SRS. Its largest modeling problem is an inheritance hierarchy (`User → Admin/Customer`) that does not match an application where one account table serves both roles and authority is a column checked by guards. Its second problem is sharing a single `LineItem` between cart and order, which would make historical order lines mutable when a product, price or option changes. The implementation uses a single `User` with `role`/`status`, and separates mutable `CartItem` rows from immutable `OrderItem` snapshots.

The corrected model also adds the entities the original diagrams were missing: `PasswordResetToken`, `OrderEvent`, `Notification`, `FlavorCategory`, normalized `FlavorNote` joins, `ContentBlock`, a typed `Report` snapshot, and the recommendation fields on `WizardRule`.

---

## 2. SRS review and clarifications

### 2.1 Requirements that were clarified

| Ref   | Original wording / issue                                                                                 | Implemented interpretation                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-01 | Registration lists name, email, password, phone, without saying whether phone is mandatory.              | Name, unique email and password are required; phone is optional. Password is at least 8 characters with a letter and a number, maximum 72 (bcrypt boundary).                                                                                                                                                                                                                                                                                 |
| FR-03 | “Reset … through their registered email.”                                                                | The reset token is random, stored only as a SHA-256 hash, expires, and is single-use. Development prints the link to the server console and optionally writes an `.eml` to `.data/outbox`; production must connect an email provider.                                                                                                                                                                                                        |
| FR-08 | Flavor wheel should show “which coffees match” a note.                                                   | Wheel categories/notes come from the database; selecting a note lists products tagged with it.                                                                                                                                                                                                                                                                                                                                               |
| FR-13 | Recommend origin, roast and exact grind.                                                                 | A rule stores origin, optional product, roast, grind and a customer-facing rationale. The recommendation page shows all of them; the product is optional when an origin has no specific bag.                                                                                                                                                                                                                                                 |
| FR-14 | Add the recommended coffee to the cart with settings pre-selected.                                       | The result form is pre-filled with the rule’s product (or a matching origin product), roast and grind; weight and quantity remain adjustable.                                                                                                                                                                                                                                                                                                |
| FR-18 | Roast customisation “where available.”                                                                   | `Product.allowRoastCustomization` controls whether the roast selector is offered; the server validates the chosen roast against it.                                                                                                                                                                                                                                                                                                          |
| FR-21 | Only a logged-in customer may place an order.                                                            | Checkout and the place-order action require an active customer session. Guests keep a database-backed `ch_cart` cookie cart that is merged on login/registration, so nothing is lost by signing in.                                                                                                                                                                                                                                          |
| FR-23 | “Create the order with status Pending after payment is verified, and … Payment Failed if payment fails.” | The order row is created **before** the gateway call so a network failure cannot lose the cart or create an untracked payment. While the payment is pending/authorised the order is `PENDING`; a decline moves the order to `PAYMENT_FAILED` and the payment to `FAILED`. Retry updates the same order/payment pair. This preserves the intent (no confirmed order without payment) while supporting FR-23’s failure state and a retry path. |
| FR-24 | Trackable statuses list omits `Payment Failed`, although FR-23 introduces it.                            | Tracked order statuses are `PENDING`, `CONFIRMED`, `PREPARING`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `PAYMENT_FAILED`. The order page explains failures and links to retry.                                                                                                                                                                                                                                                                  |
| FR-25 | Cancel “before it enters Preparing.”                                                                     | Customers may cancel in `PENDING` or `CONFIRMED`; once `PREPARING` only an admin can cancel. A paid cancellation marks the payment `REFUNDED`.                                                                                                                                                                                                                                                                                               |
| FR-26 | Notification with the order number and each status update.                                               | Every created order and every transition writes an in-app `Notification` and sends an email (console/outbox in development). In-app notifications remain visible if email delivery fails.                                                                                                                                                                                                                                                    |
| FR-27 | Profile fields list origin, roast, grind, brewing tool and weight.                                       | The profile stores the actual `Product` (which determines the origin), `BrewMethod`, roast, grind, weight and optional notes. This avoids a profile that points at an origin but cannot be reordered as a specific bag.                                                                                                                                                                                                                      |
| FR-28 | Reorder a saved profile with one click.                                                                  | Reorder adds the product and its saved options to the cart, merging duplicates, and opens the cart.                                                                                                                                                                                                                                                                                                                                          |
| FR-29 | Show extraction method, water temperature and coffee-to-water ratio.                                     | Tips come from the selected `BrewMethod` (`waterTempC`, `ratio`, `extractionTime`) plus the profile’s roast/grind/weight.                                                                                                                                                                                                                                                                                                                    |
| FR-31 | Review a product the customer purchased.                                                                 | A review requires a `PAID` payment on an order containing that product. One review per customer/product; editing the existing review is supported.                                                                                                                                                                                                                                                                                           |
| FR-35 | Manage encyclopedia content, comparisons, Flavor Wheel data, roast and brewing information.              | Admin CRUD covers origins, flavor categories/notes, brewing methods, editorial blocks and wizard rules. Comparisons and the wheel read the same normalized data.                                                                                                                                                                                                                                                                             |
| FR-39 | Sales and order reports exported as PDF.                                                                 | Sales, orders and customer reports are generated, stored as immutable snapshots, rendered in the admin UI and exported as PDF. Customer reports were added as a safe superset of “sales and order reports.”                                                                                                                                                                                                                                  |

### 2.2 Requirements that are operational rather than code

| Ref                         | Note                                                                                                                                                                                                      |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-03 (99.5% availability) | Cannot be guaranteed by application code alone. The architecture is stateless apart from the database/rate limiter; the target requires a production host, health checks, monitoring and an SLA.          |
| NFR-05 (HTTPS/TLS)          | The application is HTTPS-ready: secure cookies in production, HSTS in production, and no mixed-content dependencies. TLS termination belongs to the reverse proxy/hosting layer; documentation covers it. |
| NFR-14 (daily backup)       | The application does not schedule backups itself. Neon snapshots, `pg_dump`, retention and restore testing are documented in the README and architecture guide.                                           |

### 2.3 Deliberate implementation choices

- **Server Actions instead of a separate REST API.** Fewer moving parts, same server-side validation and authorization. The PDF route and the lightweight `/api/health` probe are the only route handlers.
- **Integer cents everywhere.** Floating-point money is a reliability bug waiting to happen; all totals, comparisons and PDF output use cents.
- **Database-backed guest carts.** A cookie-only cart would lose data across devices and make merge behavior fragile. The cookie stores only a random token.
- **One payment row per order, updated on retry.** This keeps the order/payment relationship 1:1, makes status easy to reason about, and avoids orphaned attempts. A production gateway integration could add an append-only attempt log later without changing the order contract.
- **No review moderation.** The SRS does not require it; verified-purchase gating and one-per-customer uniqueness address the main abuse vector. Moderation would be a future admin feature.
- **English-only UI.** Required by SRS §1.3. Copy and data are kept in components/seed data rather than hard-coded into business logic, leaving room for a future i18n layer.

---

## 3. UML review

### 3.1 Use-case model

The supplied use-case diagram is a good inventory but mixes scopes and leaves preconditions implicit. Corrections in the delivered diagrams:

- Split into **customer-facing** and **administrator** diagrams so the actor/use-case density stays readable.
- Customer generalises Guest; Guests can browse, search, compare, use the wizard and keep a cart, while checkout/orders/profiles/reviews require an active customer account.
- Added explicit `«include»`/`«extend»` relationships where behavior is genuinely shared: place order includes payment, retry extends payment, reorder includes cart, review/cancel extend order tracking, admin order management includes tracking.
- Documented that a customer account is required at checkout and that card data is discarded after the gateway call.
- Added admin actions that were only implied: flavor/origin/brewing content management, editorial blocks, customer suspension, report PDF export.

Delivered diagrams: [`use-case-customer.png`](diagrams/use-case-customer.png), [`use-case-admin.png`](diagrams/use-case-admin.png).

### 3.2 Class model

| Supplied model                                                             | Problem                                                                                                               | Corrected model                                                                                                                                            |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `User` ← `Admin`, `Customer` inheritance                                   | Two auth entities with duplicated fields; guests have no row; role is really a column. Suspension/status had no home. | One `User` entity with `role: Role` and `status: AccountStatus`; Guests are unauthenticated visitors. RBAC is enforced by server guards.                   |
| Shared `LineItem` between `Cart` and `Order`                               | A cart edit would rewrite order history; order lines need a price/name snapshot.                                      | `CartItem` (mutable, unique variant per cart) and `OrderItem` (snapshot of product name, origin, price and options).                                       |
| `CoffeeProduct.price: double`                                              | Floating-point money.                                                                                                 | `Product.pricePer250gCents: Int`; all totals are integer cents. Weight pricing scales linearly.                                                            |
| `CoffeeProduct.flavorNotes: String`; `CoffeeOrigin.flavorNotes: String`    | Duplicated strings, impossible to drive a wheel or filter reliably.                                                   | `FlavorCategory` → `FlavorNote` → `OriginFlavorNote` / `ProductFlavorNote`. The wheel, filters and product pages share the same data.                      |
| `WizardRule` returns origin/roast/grind, no uniqueness shown               | Duplicate rules could disagree; no explicit product/rationale; admin editing had no contract.                         | Unique `(brewMethodId, drinkStyle, flavorPref)`, optional `productId`, `rationale`, `priority`, plus origin/roast/grind.                                   |
| `Payment` with `double amount`, no provider/reference/failure details      | Cannot audit a gateway attempt or explain a failure; card fields risk creeping in.                                    | `amountCents`, `currency`, `provider`, masked `method`, `reference`, `failureReason`, `paidAt`, `status` (`PENDING/PAID/FAILED/REFUNDED`). No card fields. |
| `Order` with `totalAmount: double`, no subtotal/shipping/notes/cancelledAt | Can’t show a breakdown or audit cancellation.                                                                         | `subtotalCents`, `shippingCents`, `totalCents`, `deliveryAddress`, `notes`, `placedAt`, `cancelledAt`, `OrderStatus` including `PAYMENT_FAILED`.           |
| `OrderStatus` enum without `PAYMENT_FAILED`                                | FR-23 requires a failure state.                                                                                       | Enum includes `PAYMENT_FAILED`; transitions are a whitelist in `lib/order-state.ts`.                                                                       |
| `GrindSize` without `WHOLE_BEAN`                                           | Whole-bean is the default for a coffee store and is required by the purchase flow.                                    | `WHOLE_BEAN, EXTRA_FINE, FINE, MEDIUM, COARSE`.                                                                                                            |
| `CoffeeProfile` pointing at an origin                                      | A profile must reorder a real bag, and brewing tips depend on a brew method.                                          | Profile references `Product` and `BrewMethod`, with roast/grind/weight/notes.                                                                              |
| `Review` without purchase link or uniqueness                               | Anyone could review anything repeatedly; “verified” had no meaning.                                                   | Optional `orderId`, unique `(userId, productId)`, server-side paid-order check.                                                                            |
| `Report` with free-form `content`                                          | Cannot query/type reports or preserve a trustworthy snapshot.                                                         | Typed `ReportType`, `rangeStart/rangeEnd`, immutable `dataJson`, `generatedById`, `generatedAt`.                                                           |
| No reset-token, event, notification or editorial entities                  | Password reset, audit trail, FR-26 and editable content had no model.                                                 | `PasswordResetToken`, `OrderEvent`, `Notification`, `ContentBlock`.                                                                                        |

Delivered diagrams: [`class-diagram-1.png`](diagrams/class-diagram-1.png) (identity/catalog/wizard), [`class-diagram-2.png`](diagrams/class-diagram-2.png) (commerce/content/reporting), and the full [`erd.png`](diagrams/erd.png).

### 3.3 Behavior diagrams added

The supplied material had structural diagrams only. The delivered set adds:

- **Order state machine** — every allowed transition, the paid-payment guard, the customer cancellation window and refund behavior. [`order-state.png`](diagrams/order-state.png)
- **Payment state machine** — pending → paid/failed → retry/refund. [`payment-state.png`](diagrams/payment-state.png)
- **Checkout sequence** — validation, authoritative repricing, transaction, gateway call, success/failure branches and retry. [`checkout-sequence.png`](diagrams/checkout-sequence.png)
- **Application architecture** — route groups, server actions, guards, domain services, Prisma, gateway and mail. [`architecture.png`](diagrams/architecture.png)

### 3.4 Diagram conventions

- Sources are editable PlantUML (`.puml`) or Mermaid (`.mmd`).
- `scripts/render-diagrams.sh` renders SVG and PNG through Kroki; the script can point at a local Kroki instance with `KROKI_URL`.
- Money fields are annotated with `Cents`; enums are listed in the legend of each class diagram.
- Dashed arrows mean UML dependency/include/extend or “see other diagram,” depending on the diagram type; each diagram’s legend states its convention.

---

## 4. Functional requirements traceability

| FR    | Status | Implementation evidence                                                                                                |
| ----- | ------ | ---------------------------------------------------------------------------------------------------------------------- |
| FR-01 | Done   | `/register`, `registerSchema`, `registerAction`; unique email, bcrypt hash, optional phone.                            |
| FR-02 | Done   | `/login`, `loginAction`, JWT session, `requireUser`/`requireAdmin`, DB-backed role and status checks.                  |
| FR-03 | Done   | `/forgot-password`, `/reset-password`, hashed one-time tokens, rate limiting, outbox mail.                             |
| FR-04 | Done   | `/account/settings`, `accountProfileSchema`, `updateProfileAction`; name, phone, address.                              |
| FR-05 | Done   | `/coffee-hub`, `/coffee-hub/origins/[slug]`; acidity, body, flavor notes, heritage, description.                       |
| FR-06 | Done   | `/coffee-hub/compare`, `OriginCompare` client picker; two or more origins side by side.                                |
| FR-07 | Done   | Arabica vs Robusta visual comparison section on `/coffee-hub`.                                                         |
| FR-08 | Done   | `/flavor-wheel`, `FlavorWheelExplorer`; categories/notes from DB and matching products.                                |
| FR-09 | Done   | Roast and brewing sections on `/coffee-hub` and `/learn`; seeded `BrewMethod` data.                                    |
| FR-10 | Done   | Wizard step 1 lists the six brewing tools from `BrewMethod`.                                                           |
| FR-11 | Done   | Wizard step 2: black vs with milk/additions.                                                                           |
| FR-12 | Done   | Wizard step 3: fruity/acidic vs classic.                                                                               |
| FR-13 | Done   | `WizardRule` exact lookup; result shows origin, product, roast and exact grind.                                        |
| FR-14 | Done   | Wizard result form posts to `addToCartAction` with rule product/roast/grind pre-selected.                              |
| FR-15 | Done   | Wizard supports back/change/reset and is accessible from the header and homepage.                                      |
| FR-16 | Done   | `/products` list with price, origin, roast and availability.                                                           |
| FR-17 | Done   | `/products` search + origin/roast/flavor/price filters, sorting, pagination.                                           |
| FR-18 | Done   | Product page: weight 250/500/1000 g, grind, roast (if allowed), quantity.                                              |
| FR-19 | Done   | `addToCartAction`, `updateCartQuantityAction`, `removeCartItemAction`, `/cart`.                                        |
| FR-20 | Done   | `totalsFromLines`, cart summary, shipping rule, checkout summary.                                                      |
| FR-21 | Done   | `/checkout` guarded by `requireUser`; `placeOrderAction` re-checks session and cart ownership.                         |
| FR-22 | Done   | `chargeCard` abstraction; sandbox approve/decline cards; payment status persisted.                                     |
| FR-23 | Done   | Order/payment created atomically; paid stays `PENDING`; decline → `PAYMENT_FAILED`; retry on same order.               |
| FR-24 | Done   | `/account/orders` list and `/account/orders/[orderNumber]` timeline/status progress, including payment failure.        |
| FR-25 | Done   | `canCustomerCancel` allows `PENDING`/`CONFIRMED`; paid cancellation refunds the payment.                               |
| FR-26 | Done   | `Notification` rows on placement/transitions; email via mailer; account notifications page and badge.                  |
| FR-27 | Done   | `/account/profiles/new`, profile schema, product + brew method + roast + grind + weight + notes.                       |
| FR-28 | Done   | `reorderProfileAction` adds the profile’s coffee/options to the cart and opens it.                                     |
| FR-29 | Done   | Profile cards show brew method, water temperature, ratio, extraction time and grind/roast guidance.                    |
| FR-30 | Done   | `/account/profiles/[id]/edit`, update/delete actions with ownership checks.                                            |
| FR-31 | Done   | `submitReviewAction`; requires a paid order containing the product; upsert per user/product.                           |
| FR-32 | Done   | Product page average rating, count, verified badge, review list.                                                       |
| FR-33 | Done   | `/admin` dashboard: paid revenue, active orders, customers, average order, 7-day trend, status breakdown, top sellers. |
| FR-34 | Done   | Admin product list/new/edit; availability and featured flags; reference-safe delete.                                   |
| FR-35 | Done   | Admin origins, flavor categories/notes, brewing methods, editorial content; storefront revalidation.                   |
| FR-36 | Done   | `/admin/wizard` grouped by brew method; unique rule; origin/product/roast/grind/rationale/priority.                    |
| FR-37 | Done   | Admin orders list/detail; whitelisted transitions; paid-payment guard; events; customer notification.                  |
| FR-38 | Done   | Admin customers list/detail; suspend/activate with self/admin guards; suspended sessions lose access.                  |
| FR-39 | Done   | `/admin/reports` generate/list/detail; SALES/ORDERS/CUSTOMERS; immutable snapshot; PDF route with auth.                |

---

## 5. Non-functional requirements verification

| NFR                                     | Status      | Evidence / note                                                                                                                                              |
| --------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NFR-01 ≤ 2 s page/search                | Met locally | Server components, indexed queries, warm production route checks well under 200 ms. Load testing on the target host recommended.                             |
| NFR-02 wizard ≤ 1 s                     | Met         | Exact indexed rule lookup; UI resolves on the final answer without a round trip beyond the rule fetch.                                                       |
| NFR-03 99.5% availability               | Operational | Requires production hosting, health checks, monitoring and an SLA; app is stateless apart from DB/limiter.                                                   |
| NFR-04 hashed passwords                 | Met         | bcrypt cost 12; no plaintext column; dummy-hash comparison avoids user enumeration.                                                                          |
| NFR-05 HTTPS/TLS                        | HTTPS-ready | Secure cookies in production, HSTS in production; TLS terminated by the deployment proxy.                                                                    |
| NFR-06 RBAC                             | Met         | Guards in layouts **and** actions; role + account status checked against DB; `/forbidden` for role denial.                                                   |
| NFR-07 no card data stored              | Met         | Card fields validated in memory, passed to gateway abstraction, discarded; masked method + reference only. Verified by searching DB/log after test payments. |
| NFR-08 responsive UI                    | Met         | Mobile drawer nav, fluid grids, responsive admin tables/cards, touch-sized controls.                                                                         |
| NFR-09 wizard without instructions      | Met         | Three labelled questions, progress indicator, plain-language choices, back/reset.                                                                            |
| NFR-10 understandable comparisons/wheel | Met         | Visual labels, short copy, direct product links.                                                                                                             |
| NFR-11 modularity/extensibility         | Met         | New origins, notes, methods, products and rules are data/admin edits; domain logic isolated in `src/lib`.                                                    |
| NFR-12 future languages                 | Prepared    | English-only UI per SRS; copy is component-level, business logic is language-neutral. No i18n framework yet.                                                 |
| NFR-13 order consistency                | Met         | Transactional order/payment creation; paid-payment guard on fulfilment; state whitelist; order events.                                                       |
| NFR-14 daily backups                    | Operational | Backup commands/retention documented; scheduler is a deployment responsibility.                                                                              |

---

## 6. Remaining gaps and recommended next steps

1. **Real payment provider / hosted fields.** The sandbox is intentionally deterministic. A production integration should tokenize card data at the provider so it never touches Coffee Hub infrastructure.
2. **Scheduled backups and restore drills.** Add a cron/systemd timer and a documented restore test.
3. **Shared rate limiting.** Replace the in-memory map with Redis when running more than one instance.
4. **Email provider.** Connect SMTP/API delivery and bounce handling.
5. **Automated browser journeys.** Add Playwright tests for checkout, retry and admin transitions; keep the current unit suite as the fast gate.
6. **Accessibility audit.** The UI uses semantic landmarks/labels and visible focus, but a formal axe/Lighthouse pass is still recommended.
7. **PostgreSQL migration.** Generate an initial migration and run the integration suite against PostgreSQL before production.
8. **Report queue.** For large date ranges/datasets, generate PDFs asynchronously and store them in object storage.
