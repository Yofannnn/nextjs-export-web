# Architecture

How this project is built, and why. Read this before changing anything structural.
For "how do I run it" see the [README](../README.md).

> **Keep it honest.** Update this file when you add a feature folder, change how sign-in works,
> or change how the public pages are cached. An outdated architecture note is worse than none.

---

## 1. What it is

A bilingual (English / Indonesian) website for an export business:

- **Public site**: landing page with origin hubs (where the goods come from), product catalog,
  certifications, container planner and a request-for-quotation (RFQ) form.
- **Admin**: sign-in protected screens to manage products, categories, certifications, export
  documents and origin hubs, and to work through incoming inquiries.

The public site is translated; the admin screens are English only (their text is written directly in
the components, not in `messages/`). Both have a light and dark theme (`next-themes`, light by default).

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS v4 · next-intl · PostgreSQL ·
Prisma 7 (`@prisma/adapter-pg`) · zod + react-hook-form · argon2 for passwords · nodemailer (SMTP email).

### Domain words

| Word                | Meaning                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| **RFQ**             | Request For Quotation: what a buyer submits. Stored as an _inquiry_.    |
| **MOQ**             | Minimum order quantity (in metric tonnes, MT).                          |
| **Incoterm**        | Who pays for what in shipping: FOB, CIF, CFR.                           |
| **Certification**   | A standard the _company_ holds (HACCP, Halal). Needs proof, can expire. |
| **Export document** | Paper issued _per shipment_ (phytosanitary, health certificate).        |
| **Reefer**          | Refrigerated shipping container.                                        |

---

## 2. Big picture

```mermaid
flowchart LR
  Visitor([Visitor / buyer]) -->|pages| Public["Public site<br/>app/[locale]"]
  Visitor -->|RFQ form| ActionPublic["submitRfq<br/>(server action)"]
  AdminUser([Admin]) -->|pages + forms| AdminApp["Admin<br/>app/[locale]/admin"]
  AdminApp -->|server actions| Actions["actions.ts"]

  Public --> Services["services<br/>(business rules)"]
  AdminApp --> Services
  Actions --> Services
  ActionPublic --> Services
  Services --> Repos["repositories<br/>(the only Prisma users)"]
  Repos --> DB[(PostgreSQL)]
  Services -.->|best effort| Email[SMTP email]
```

Everything runs in one Next.js app. There is no separate API server: pages call services directly
on the server, and forms call **server actions**.

---

## 3. Folder map

```
prisma/              schema.prisma, migrations/
scripts/admin.ts     create / manage admin accounts from the terminal
messages/            en.json, id.json  (UI text)
src/
  proxy.ts           language routing + "no cookie -> sign-in" redirect for the admin
  app/
    [locale]/        the public site (layout.tsx, page.tsx)
      admin/         the admin: layout, page, login/, products/, categories/, certifications/,
                     documents/, origins/, rfqs/   (URLs look like /en/admin/products)
  components/
    layout/          Header, TopBar, Footer, LanguageSwitcher, MobileMenu, NavLinks, HideOnAdmin
      admin/         AdminShell: sidebar, sign-out and the toast area
    shared/          FormField, LocalizedField (translated inputs)
      admin/         PageHeader, DataTable, ConfirmButton and other admin building blocks
    ui/              shadcn-style parts (button, dialog, sidebar, toast) and animations
  config/            site.ts, image.ts, stats.ts  (read from env)
  features/          one folder per area (below)
  generated/prisma/  the generated Prisma client (not committed)
  i18n/              next-intl routing, navigation, request config
  hooks/             use-mobile, use-redirect-after-save
  lib/               shared helpers: env-reader, prisma, prisma-errors, result, run-action, revalidate,
                     requireAdmin, requireAdminPage, mailer, limiter, formSchema, dbEnum, slug,
                     format, localized
```

### Inside a feature

Everything a person sees (public **and** admin screens) sits at the root of the feature folder.
Everything that runs only on the server is in `server/`:

```
features/products/
  Products.tsx, ProductCatalog.tsx, ProductCard.tsx, ProductDialog.tsx   public catalog
  ProductForm.tsx, ProductTable.tsx                                       admin screens
  schema.ts      zod schemas, shared by the browser and the server
  types.ts       plain types
  mappers.ts     database row <-> app type, and form values <-> input (pure)
  categories/    the same layout again, for product categories
  server/
    repository.ts   Prisma queries. The ONLY place that talks to the database.
    service.ts      business rules: public functions + admin functions.
    actions.ts      "use server": what the forms call
```

`compliance/` covers two things, certifications and export documents. They share the same screens and
server code, switched by a `kind` argument (`kinds.ts`, `pages.tsx`, `server/repository.ts`).

`rfq/`, `compliance/`, `origins/` and `auth/` follow the same shape. Landing-only sections with no
data behind them (`hero`, `about`, `planner`) are plain folders.

There is no `src/data/` folder any more: everything the owner edits lives in the database (section 9).

> **The admin lives inside `[locale]`.** That is why its URLs are `/en/admin/...` and why the proxy
> strips the language before checking for `/admin`. It also means the admin inherits the public
> layout (top bar, header, footer) unless that layout hides them for admin pages.

> Small inconsistencies to tidy when you next touch them: `mappers.ts` is at the feature root in
> `products`, `compliance` and `origins` but inside `server/` in `rfq`; `auth` has `type.ts` where
> the others have `types.ts`.

---

## 4. The three layers (the most important rule)

| Layer          | Does                                                                                                   | Must not                     |
| -------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------- |
| **repository** | Prisma queries, nothing else                                                                           | contain rules, check sign-in |
| **service**    | rules: what is valid, what is allowed, what refuses. Admin functions start with `await requireAdmin()` | query the database itself    |
| **actions**    | thin: `requireAdmin()` -> validate with zod -> call service -> refresh the cache -> return a `Result`  | contain business rules       |

Pages and components call **services** (never repositories, never Prisma). Services and mappers may
import Prisma's types and constants (such as `Prisma.DbNull`), but only repositories query. A service
may use another feature's repository: products calls `categoryExists`.

Not every action fits the admin pattern: `loginAction`, `logoutAction` and `submitRfq` are public, and
`submitRfq` returns its own `RfqResult` instead of `Result`.

### Results instead of exceptions

Expected problems return a `Result` (`src/lib/result.ts`):

```ts
{ ok: true, data } | { ok: false, code, message, fieldErrors? }
// code: invalid | not_found | conflict | in_use | forbidden | server
```

`fieldErrors` uses the form's field paths (`"name.en"`, `"specs.0.label.en"`), so the form can put
each message next to its field. Unexpected errors are logged on the server and the form only sees a
generic message (`runAction` in `lib/run-action.ts`).

---

## 5. Request flows

### 5.1 A visitor opens the site

`/en` and `/id` are **prerendered** from the database. They are rebuilt when an admin changes
public content (see section 8).

The `[locale]` layout hides the top bar, header and footer on admin pages with `HideOnAdmin`. The footer
is a server component that reads products and origin hubs, and it is still rendered on the server for
admin pages even though it is not shown.

### 5.2 A buyer submits an RFQ

1. Browser: react-hook-form + zod validate; the form sends the values to `submitRfq`.
2. Server (`processRfq`): validate again -> bot checks (hidden field filled, or submitted in under
   2 seconds -> fake success, nothing stored) -> the product must exist and be **ACTIVE**.
3. Save the inquiry under a unique reference (`RFQ-20261117-A7F2`); a clash is retried with a new one.
4. Send the notification email to the team (`server/notify.ts`, sent by `lib/mailer.ts`).
   **Best effort**: if it fails the buyer still succeeds and the failure is logged with the reference.
5. Return the reference to show to the buyer.

The inquiry keeps a copy of the product's slug and name, so it stays readable if the product is
ever removed.

### 5.3 An admin saves a product

1. Form (react-hook-form + the same zod schema) -> `createProductAction` / `updateProductAction`.
2. Action: `requireAdmin()` first -> parse with zod -> `toProductInput`.
3. Service: references exist (category, certifications, documents), slug is free (create) or
   unchanged (update).
4. Repository: **one** nested write (columns + images + links), so it is all-or-nothing. An update
   deletes the old images and links and creates them again.
5. Action refreshes the public site and the admin and returns the `Result`. On success the form shows
   a toast and goes back to the list after 3 seconds (`useRedirectAfterSave`), for both create and
   edit. On failure it shows the field errors, or sends an expired session to the sign-in page.

Categories, certifications, export documents and origin hubs save the same way, and can also be
deleted from their edit screen (with a confirmation). The inquiry status and note form stays on the
page and says "Saved."

---

## 6. Authentication

Stateful sessions in the database. No JWT, no refresh tokens: the admin is a browser on the same
site, so a cookie plus a database row is simpler and can be revoked at once.

- **No sign-up page.** Accounts are created with `npm run admin:create -- email`.
  Each person gets their own account; do not share one.
- **Passwords:** argon2id hashes (`@node-rs/argon2`). At most 2 hashes run at once, so a flood of
  attempts cannot exhaust memory.
- **Sign-in:** every failure (unknown email, wrong password, locked) returns the same message.
  Unknown emails still do the slow hashing work, so timing reveals nothing. 5 wrong passwords in a
  row lock the account for 15 minutes.
- **Session:** a random 256-bit token in an `httpOnly`, `SameSite=Lax` cookie (`Secure` and
  `__Host-` prefixed in production). Only the **SHA-256 hash** of the token is stored, so a leaked
  database gives no working sessions.
- **Lifetime:** 7 days without activity (moves forward while you work), 30 days hard limit.
- **Every sign-in creates a new session** next to the old ones (several devices at once). Sessions
  end by: sign-out (that one), expiry, `admin:password` (all of that admin's), or deleting the admin.

### Three places check it

| Where                | What it checks                                    | Real security?         |
| -------------------- | ------------------------------------------------- | ---------------------- |
| `proxy.ts`           | a cookie exists, else redirect to sign-in         | no, convenience only   |
| admin pages / layout | `requireAdminPage()`, **before** reading any data | yes                    |
| services and actions | `requireAdmin()`, first line                      | yes, the important one |

Pages and layouts render at the same time in Next.js, and server actions are public HTTP endpoints,
so the check cannot live only in a layout.

---

## 7. Data model

```mermaid
erDiagram
  product_categories ||--o{ products : "has"
  products ||--o{ product_images : "has"
  products ||--o{ product_certifications : "ticks"
  certifications ||--o{ product_certifications : "used by"
  products ||--o{ product_documents : "ticks"
  export_documents ||--o{ product_documents : "used by"
  products |o--o{ rfqs : "asked about"
  admins ||--o{ admin_sessions : "signed in as"
  origin_hubs {
    string id PK
    json name
    json items
  }
```

`origin_hubs` stands alone: nothing points at it.

Decisions behind it:

- **Translated text is JSON `{ "en": "...", "id": "..." }`.** English is required, Indonesian is
  optional; an empty Indonesian text falls back to English (`pick()` in `lib/localized.ts`).
- **Reference tables use a stable text code as id** (`fisheries`, `haccp`, `malang-lumajang`). It
  never changes once something points at it; the admin locks it after creation.
- **Origin hubs keep their commodities as a JSON list** of translated texts (`items`). They are free
  text with no relations of their own, so a child table would add nothing. `icon` and `tone` are plain
  strings checked by zod; the Tailwind classes for each tone live in `OriginCard.tsx`, not in the
  database. To offer a new icon or color: `features/origins/constants.ts` and the maps in `OriginCard.tsx`.
- **Link tables are explicit** (not implicit many-to-many) so they can later carry a certificate
  number, expiry date or file per product.
- **Products are archived, not deleted.** `ARCHIVED` hides them but keeps old inquiries meaningful.
- **A category / certification / document that is in use cannot be deleted** (`Restrict` in the
  database, and a friendly message from the service).
- **Inquiries copy the product's slug and name**, and their product link becomes null if the product
  is deleted.
- **Enums in the database** (`ACTIVE`, `COMING_SOON`, ...) map to lowercase-hyphen strings in the app
  (`"coming-soon"`) through `toDbEnum` / `fromDbEnum`.

---

## 8. Caching and freshness

The public pages are prerendered, so they must be refreshed when the data changes:

- Every admin action that changes public data calls `revalidatePublicSite()`
  (`revalidatePath("/[locale]", "layout")`), and `revalidateAdmin()` for the admin screens and the
  "new inquiries" badge. `revalidateAdmin()` passes `/admin`, without the `[locale]` segment the real
  route has, so it probably matches nothing (section 12).
- There is **no time-based fallback** today: a prerendered page changes only when an admin action
  revalidates it or on the next deploy. Content edited directly in the database (SQL) stays hidden
  until then. To add a safety net, `export const revalidate = 3600` in `src/app/[locale]/page.tsx`.
- Admin screens must never be prerendered: they read the session cookie and live data. The admin
  layout sets `dynamic = "force-dynamic"`.
- **The database must be reachable while building**, because the home page and footer read it.

> This is the **classic** caching model. It assumes `cacheComponents` is **off** in `next.config.ts`.
> With `cacheComponents: true` the route settings above are not allowed and every database read
> must be wrapped in `"use cache"` or `<Suspense>`: that is a separate migration.

---

## 9. Where content lives

| Kind                                                          | Lives in                           | Why                                                  |
| ------------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------- |
| Public button labels, headings, form text, hero route figures | `messages/en.json`, `id.json`      | UI text, translated by developers                    |
| Admin screen text                                             | the components (English only)      | used by the team only                                |
| Container capacities and types used by the calculator         | `features/planner/data.ts`         | fixed planning figures                               |
| Products, categories, certifications, documents, origin hubs  | **database** (edited in the admin) | the owner changes them                               |
| Company name, contact, NIB, address                           | env vars (`config/site.ts`)        | per deployment; required, the build fails if missing |
| About section image                                           | `ABOUT_IMAGE_URL` (full URL)       | one fixed slot; the hero uses no image               |
| Product images                                                | full URLs stored with the product  | many, edited in the admin                            |

There is no seed script. A fresh database starts empty, and the owner creates content in the admin.
The one exception: the migration that created `origin_hubs` also inserts the three hubs that used to
be hardcoded, so the "Supply Corridor" section is not blank after deploying.

---

## 10. Environment variables

| Variable                                               | Purpose                                                                                            |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                         | PostgreSQL connection                                                                              |
| `SITE_NAME`, `SITE_TAGLINE`                            | brand shown in header and footer                                                                   |
| `CONTACT_EMAIL`, `CONTACT_WHATSAPP`                    | contact details (top bar, footer, error messages)                                                  |
| `COMPANY_NIB`, `COMPANY_KBLI`, `COMPANY_ADDRESS`       | legal details in the footer                                                                        |
| `RFQ_REPLY_HOURS`                                      | the reply time promised to buyers (default 12): only promise what you can meet                     |
| `STAT_COUNTRIES`, `STAT_VOLUME`, `STAT_COMPLIANCE`     | optional hero figures; empty = hidden                                                              |
| `ABOUT_IMAGE_URL`                                      | about section image (full URL). **Required**                                                       |
| `IMAGE_HOST`                                           | the **one** host `next/image` may load images from over HTTPS (about and product images). Required |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | the mail server used to send notifications                                                         |
| `RFQ_TO_EMAIL`, `RFQ_FROM_EMAIL`                       | who receives inquiries (comma separated), and the sender address                                   |

Email is sent by `src/lib/mailer.ts` with nodemailer over SMTP. In development, when SMTP is not
configured, the email is printed to the terminal instead. In production it fails (and the failure is
logged), but the buyer's inquiry is still saved. To change provider (for example an
HTTPS email API), rewrite only `sendMail` in that file.

`.env` and `.env.local` are never committed; `.env.example` is. The Prisma commands read **only
`.env`** (`prisma7.config.ts` loads `dotenv/config`), so keep `DATABASE_URL` there. `scripts/admin.ts` reads
`.env.local` first, then `.env`.

---

## 11. Security notes

- Every admin service function and action calls `requireAdmin()` first.
- Server actions are public endpoints: all input is re-validated on the server with the same zod
  schemas the forms use, and the product shown in the RFQ form is checked against the database.
- Buyer text is never rendered as HTML (React escapes it; the notification email is plain text).
- Admin pages get `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `nosniff`,
  `Referrer-Policy: same-origin` and `no-store`, set in `next.config.ts` for `/:locale/admin/:path*`.
  Check after deploying with `curl -I <site>/en/admin/login`.
- The inquiry search escapes `%` and `_`, which Prisma would otherwise treat as wildcards.
- Sign-in redirects accept only paths inside `/admin` (no open redirect).

## 12. Known issues and limits

### Bugs to fix

- **Sign-in is case-sensitive on email.** `scripts/admin.ts` stores emails in lowercase, but
  `loginSchema` only trims. Fix: lowercase the email in the schema.
- **`revalidateAdmin()` path.** Likely fix: `revalidatePath("/[locale]/admin", "layout")`. Admin pages
  are dynamic, so the effect today is limited. Not verified in a running app.
- **Image URLs are not checked against `IMAGE_HOST`.** The product form accepts any URL, but an image
  from another host (or over plain `http`) will not load on the public site.

### Not built yet

- Automated tests.
- Rate limiting on the buyer's RFQ form (only a hidden field and a minimum fill time).
- Two-factor sign-in and password reset by email (the command `admin:password` resets a password).
- Deleting an inquiry (needed for privacy requests) and a retention rule for old inquiries.
- Product deletion (products are archived), image upload (images are URLs).
- A privacy policy page: the RFQ form collects names, emails and phone numbers.

---

## 13. How to...

**Add a field to products:** `prisma/schema.prisma` -> `npx prisma migrate dev --name <what_changed>` ->
`features/products/types.ts` -> `schema.ts` -> `mappers.ts` (`emptyProductForm`, `toFormValues`,
`toProductInput`, `toProduct`, `toProductColumns`) -> `ProductForm.tsx` -> the public UI that shows it.

**Add a language:** add it to `i18n/routing.ts` and add `messages/xx.json`. `LocalizedField` shows the new
box automatically, but these are written for `en` and `id` only and need the new key: the schemas in
`lib/formSchema.ts`, the `localizedSchema` copies in the services and product mappers, the empty form
values and mappers, `LANGUAGE_NAMES`, and in `rfq/` the `locale` enum, `server/mappers.ts`,
`LANGUAGE_LABELS` and `mailtoLink`.

**Add an origin hub:** Admin -> Origins -> New. Up to 8 commodities per hub, each in English and
(optionally) Indonesian.

**Add a certification or export document:** Admin -> Certifications / Export documents -> New, then tick
it on the products that have it.

**Add an admin:** `npm run admin:create -- email` (each person gets their own account). The other commands:
`admin:password` (new password, signs that admin out everywhere), `admin:unlock`, `admin:list`.

**Deploy:** set the env vars -> `npx prisma migrate deploy` -> build (database reachable) ->
create the first admin with `admin:create` pointed at the production database.
