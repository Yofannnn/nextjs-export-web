# Export Web

A bilingual (English / Indonesian) website for an agricultural and fisheries export business.
Buyers browse the products and send a request for quotation (RFQ); the team manages everything
from a protected admin.

## Features

**Public site**

- Landing page in English and Indonesian
- Origin hubs: where the goods come from
- Product catalog with category filter and product details
- Certifications and export documents
- Container planner and calculator
- RFQ form that saves the inquiry and emails the team
- Light and dark theme

**Admin** (sign-in required, English only)

- Manage products, categories, certifications, export documents and origin hubs
- Work through incoming inquiries (status, filters, details)
- Accounts are created from the terminal; there is no public sign-up page

## Tech stack

Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · next-intl · PostgreSQL · Prisma 7 ·
zod + react-hook-form · argon2 · nodemailer

## Requirements

- Node.js 20.9 or newer
- A PostgreSQL database you can connect to

## Getting started

```bash
git clone https://github.com/Yofannnn/nextjs-export-web.git
cd nextjs-export-web
npm install

cp .env.example .env          # then fill it in, see "Environment variables"
npx prisma migrate dev        # creates the tables and generates the Prisma client
npm run admin:create -- you@example.com
npm run dev
```

Open <http://localhost:3000>. The admin is at `/en/admin`.

A new database starts empty, except for three example origin hubs added by a migration. Add your
products, categories and certifications in the admin.

> Keep your variables in `.env`. The Prisma commands read only that file, not `.env.local`.

## Environment variables

`.env.example` lists everything with comments. In short:

| Variable                                               | Required  | Purpose                                                                              |
| ------------------------------------------------------ | --------- | ------------------------------------------------------------------------------------ |
| `DATABASE_URL`                                         | yes       | PostgreSQL connection string                                                         |
| `SITE_NAME`, `SITE_TAGLINE`                            | yes       | Brand name and tagline                                                               |
| `CONTACT_EMAIL`, `CONTACT_WHATSAPP`                    | yes       | Contact details                                                                      |
| `COMPANY_NIB`, `COMPANY_KBLI`, `COMPANY_ADDRESS`       | yes       | Legal details shown in the footer                                                    |
| `ABOUT_IMAGE_URL`                                      | yes       | Full URL of the about section image                                                  |
| `IMAGE_HOST`                                           | yes       | The one host `next/image` may load images from over HTTPS (about and product images) |
| `RFQ_REPLY_HOURS`                                      | no        | Reply time promised to buyers (default 12)                                           |
| `STAT_COUNTRIES`, `STAT_VOLUME`, `STAT_COMPLIANCE`     | no        | Hero figures; empty means hidden                                                     |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | for email | Mail server for inquiry notifications                                                |
| `RFQ_TO_EMAIL`, `RFQ_FROM_EMAIL`                       | for email | Who receives inquiries (comma separated) and the sender address                      |

Without the email settings, inquiries are still saved. In development the email is printed to the
terminal instead of being sent.

## Scripts

| Command                             | What it does                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| `npm run dev`                       | Start the dev server                                                                 |
| `npm run build`                     | Generate the Prisma client and build for production (the database must be reachable) |
| `npm run start`                     | Run the production build                                                             |
| `npm run lint`                      | Check the code with ESLint                                                           |
| `npm run format`                    | Format the code with Prettier                                                        |
| `npm run admin:create -- <email>`   | Create an admin account (asks for the password)                                      |
| `npm run admin:password -- <email>` | Set a new password and sign that admin out everywhere                                |
| `npm run admin:unlock -- <email>`   | Lift the lock after too many wrong passwords                                         |
| `npm run admin:list`                | List admin accounts                                                                  |

To change the database schema, edit `prisma/schema.prisma` and run
`npx prisma migrate dev --name <what_changed>`.

## Project structure

```
prisma/            schema and migrations
scripts/admin.ts   admin account commands
messages/          UI text (en.json, id.json)
src/
  app/[locale]/    public pages, and the admin under admin/
  components/      layout, shared form fields, ui
  config/          site details, image and hero figures (read from env)
  hooks/           shared React hooks
  i18n/            language routing and messages loading
  features/        one folder per area: products, compliance, origins, rfq, auth, ...
  lib/             shared helpers
```

Each data feature keeps its screens at the folder root and its server code in `server/`
(`repository` for Prisma queries, `service` for the rules, `actions` for what forms call).
[docs/architecture.md](docs/architecture.md) explains the layers, request flows, sign-in, caching and
data model. Read it before changing anything structural.

## Deploying

1. Set the environment variables on the host.
2. Apply the migrations: `npx prisma migrate deploy`.
3. Build with the database reachable: `npm run build`, then `npm run start`.
4. Create the first admin against the production database: `npm run admin:create -- you@example.com`.

Apply the migrations **before** the new code goes live, otherwise pages that read a new table fail.
