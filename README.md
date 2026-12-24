# Wellnest

A healthcare appointment platform where patients find verified doctors, book a free time slot and pay online, doctors manage their schedule, and admins approve doctors and oversee the platform.

(The assignment brief calls this project "CareSync". The name was changed to Wellnest.)

## Live site

| | Address |
|---|---|
| Website | https://wellnest-healthcare-service-platfor.vercel.app |
| API health check | https://wellnest-healthcare-service-platform.onrender.com/api/v1/health |

> **First visit may be slow.** The API runs on Render's free plan, which goes to sleep after about 15 minutes without visitors. The first request can take around a minute while it wakes up. Open the API health link above first, wait until it shows `"database":"connected"`, then use the website.

## Test accounts

Payments run in **Stripe test mode**, so no real money moves. Use Stripe's test card `4242 4242 4242 4242`, any future expiry date and any 3-digit CVC.

| Role | Email | Password |
|---|---|---|
| Admin | `<fill in: your ADMIN_EMAIL>` | `<fill in: your ADMIN_PASSWORD>` |
| Doctor (approved) | `live.doctor.8d18a6@example.com` | `Wn2f7a95d5dc567aQ9` |
| Patient | `live.patient.8d18a6@example.com` | `Wn434d13a4cebe8cQ9` |

The 10 demo doctors (`demo.doctor1@example.com` to `demo.doctor10@example.com`) are for browsing. You can also register a new patient or doctor at `/register`.

These accounts are for marking only and hold no real data.

## Demo data

The doctor pictures are original cartoon drawings made for this project (`apps/web/public/avatars`), not photos of real people. The 10 doctors on the site (`demo.doctorN@example.com`) are **made-up demo profiles** created by the seed script, with fake license numbers. The four patient reviews on the home page are **sample text written for the demo**, and the page says so. No real person or clinic is shown.

## Features

### Everyone
- Home page with search, departments, how it works, featured doctors, live stats and a testimonial slider, with scroll and hover animations (they switch off for visitors who prefer reduced motion)
- Departments page with the number of verified doctors in each, common reasons to visit, and a link to the filtered doctor list
- About page (mission, values, how doctors are verified) and Contact page (validated form with a spam trap and rate limit, contact details, OpenStreetMap map; the map location and email address are samples)
- Health assistant (`/ai-assistant`): the patient describes a problem in their own words and gets a suggested department, the words that were noticed, and up to three real doctors from the site (most experienced first), with an urgent warning for emergency phrases. It works by **keyword matching, not a language model**, needs no API key, and does not save or log what is typed
- Find Specialists: filter by department, city (type-ahead), doctor gender and fee range (min and max), sort by fee or experience, paginated results
- Doctor profile page with qualifications, clinic, fee and the free time slots
- Responsive layout (phone, tablet, desktop), navbar and footer
- Register and login with email and password
- Picture upload: profile pictures, doctor photos and license scans are uploaded to **ImgBB** through our own server, so the ImgBB key never reaches the browser. The browser shrinks the picture first, and the server checks the real file type (not just the name) and the size
- Profile page (`/profile`, any logged-in role): edit name, phone and picture link, and change the password (the current password is required). Email and role cannot be changed here

### Patient
- Book a free slot, add an optional note about the problem
- Pay by card through Stripe Checkout (hosted by Stripe, so card details never touch this server)
- "My appointments" with status badges, **Pay now** for unpaid bookings, and a two-step **Cancel** for pending ones
- Payment confirmation page that checks the payment with Stripe

### Doctor (called "operator" in the brief)
- Dashboard with revenue, appointment count, average rating, and monthly charts
- Doctor profile that must be completed after registering (a new doctor is taken straight to it): type of doctor, gender, qualifications, experience, country, city, clinic or hospital, license number, fee and a photo, plus optional languages and a short introduction. Type-ahead boxes (department, country, city) and tap-to-add buttons (degrees, languages) make it quick, and everything stays editable. An admin must approve it before patients can see the doctor
- Create and remove time slots (overlapping slots are refused; booked slots are locked)
- Patient queue: Upcoming, Awaiting payment, Completed. Start a consultation, then mark it completed

### Admin
- Platform statistics: revenue, users, active appointments, busiest departments, charts
- Doctor approval: review license details, approve or reject
- User management: search, filter by role, suspend or reactivate, change a role (with a confirmation step)
- All appointments with a status filter
- Payment audit with Stripe receipt links
- Messages sent through the Contact page

## The four technical challenges

| Challenge | How it is solved | Where |
|---|---|---|
| **Aggregation analytics** | MongoDB aggregation pipelines (`$match`, `$group`, `$project`, `$lookup`, `$dateToString`) produce revenue per month, appointments per month, ratings and busiest departments | `apps/api/src/controllers/analytics.controller.ts` |
| **Double-booking prevention** | Booking runs in a transaction that flips the slot's `isBooked` flag with one atomic `findOneAndUpdate`. A second request for the same slot fails. Two database indexes back this up: a unique index on doctor + start time, and a unique index on the appointment's slot for active statuses. Creating overlapping slots is serialised with a per-doctor transaction lock | `apps/api/src/controllers/appointment.controller.ts`, `slot.controller.ts`, `models/` |
| **Role-based JWT middleware** | The JWT is stored in an **HttpOnly cookie** (never `localStorage`). `authenticate` checks the token and that the account is still active; `authorize("doctor")` and similar check the role on every protected route | `apps/api/src/middleware/auth.middleware.ts` |
| **Compound search with pagination** | One query combines department, city and fee filters with sorting, `skip`/`limit`, and a total count. User text is regex-escaped so it cannot inject patterns | `apps/api/src/controllers/doctor-search.controller.ts` |

## Tech stack

- **Web:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Radix UI, Sonner toasts, lucide icons
- **API:** Express 5, TypeScript, MongoDB Atlas with Mongoose 9, Zod 4 validation, JWT, bcryptjs, helmet, CORS, rate limiting
- **Payments:** Stripe (Checkout, test mode)
- **Shared package:** types, Zod schemas and constants used by both apps, so the browser and the server validate with the same rules
- **Tooling:** pnpm workspaces (monorepo), `tsx`, `tsup`
- **Hosting:** Vercel (web), Render (API), MongoDB Atlas (database)

## How it fits together

```
Browser  ->  Next.js (Vercel)  --/api/* rewrite-->  Express API (Render)  ->  MongoDB Atlas
                                                          |
                                                          +-> Stripe (checkout, webhook)
```

The browser only talks to its own address. Next.js forwards `/api/...` to the Express server, so the login cookie is first-party and there are no CORS problems. The API also refuses state-changing requests whose `Origin` is not the website's address.

Times are stored in UTC and shown in each visitor's own time zone.

## Project layout

| Folder | Package | What it is |
|---|---|---|
| `apps/web` | `@wellnest/web` | The website |
| `apps/api` | `@wellnest/api` | The backend: routes, controllers, models, scripts |
| `packages/shared` | `@wellnest/shared` | Shared types, validation schemas, constants |

## API overview

All routes live under `/api/v1`. `public` needs no login.

| Area | Routes | Who |
|---|---|---|
| Health | `GET /health` | public |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`, `GET /auth/me`, `PATCH /auth/me`, `POST /auth/change-password` | public / logged in |
| Doctors | `GET /doctors` (search), `GET /doctors/:id` | public |
| Own profile | `GET /doctors/me`, `PUT /doctors/me` | doctor |
| Slots | `GET /slots/mine`, `POST /slots`, `PUT /slots/:id`, `DELETE /slots/:id` | doctor |
| Appointments | `POST /appointments`, `GET /appointments/mine`, `PATCH /appointments/:id/cancel` | patient |
| Queue | `GET /appointments/queue`, `PATCH /appointments/:id/status` | doctor |
| Payments | `POST /payments/checkout`, `/payments/confirm`, `GET /payments/mine`, `POST /payments/webhook` | patient / Stripe |
| Reviews | `POST /reviews` | patient |
| Contact | `POST /contact` (5 per hour per address) | public |
| Health assistant | `POST /assistant` (30 per hour per address) | public |
| Picture upload | `POST /uploads` (20 per hour per address, max 2 MB, PNG/JPEG/WEBP/GIF) | logged in |
| Analytics | `GET /analytics/operator`, `GET /analytics/admin` | doctor / admin |
| Admin | `GET /admin/doctors`, `PATCH /admin/doctors/:id/status`, `GET /admin/users`, `PATCH /admin/users/:id`, `GET /admin/appointments`, `GET /admin/payments`, `GET /admin/messages` | admin |

## Run it on your computer

You need **Node.js 24**, **pnpm 12**, a free **MongoDB Atlas** cluster and a free **Stripe** account (test mode). Commands are for Windows PowerShell; the folder name has a space, so keep the quotes.

```powershell
cd "c:\sara folders\wellnest-healthcare-service-platform"
pnpm install
```

### 1. Create the settings files

Copy the values from `.env.example` into two files that are never committed:

- `apps/api/.env`
- `apps/web/.env.local`

| Variable | File | Meaning |
|---|---|---|
| `MONGODB_URI` | api | Atlas connection string, ending in the database name (for example `/wellnest`) |
| `JWT_SECRET` | api | A long random string, at least 32 characters. Generate your own |
| `JWT_EXPIRES_IN` | api | Login length, for example `7d` |
| `CLIENT_URL` | api | The website's address: `http://localhost:3000` locally |
| `STRIPE_SECRET_KEY` | api | Stripe **test** key, starts with `sk_test_` (live keys are refused) |
| `STRIPE_WEBHOOK_SECRET` | api | Optional, starts with `whsec_` |
| `IMGBB_API_KEY` | api | Free key from imgbb.com. Needed for picture upload (links can still be pasted without it) |
| `TRUST_PROXY_HOPS` | api | `1` on Render, leave unset locally |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | api | Used only by the create-admin script |
| `SEED_PASSWORD` | api | Password for the demo doctors |
| `API_URL` | web | Where Next.js forwards `/api` requests: `http://localhost:4000` locally |

### 2. Create the admin and the demo doctors

```powershell
pnpm --filter @wellnest/api create-admin
pnpm --filter @wellnest/api seed
```

Both scripts are safe to run again. Check the output says the database you expect.

### 3. Start both apps (two terminals)

```powershell
pnpm dev:api
pnpm dev:web
```

Open http://localhost:3000. The API runs on http://localhost:4000 (health check at `/api/v1/health`).

### Other commands

| Command | What it does |
|---|---|
| `pnpm typecheck` | Type-checks every workspace |
| `pnpm build` | Builds every workspace |
| `pnpm workspaces:list` | Lists the workspaces |

## Deployment notes

- **Render (API):**
  - Build command: `npx --yes pnpm@12.29.0 install --frozen-lockfile --prod=false && npx --yes pnpm@12.29.0 --filter @wellnest/api build`
  - Start command: `node apps/api/dist/server.js`
  - Health check path: `/api/v1/health`
  - Environment: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `STRIPE_SECRET_KEY`, `TRUST_PROXY_HOPS=1`, `CLIENT_URL` (the Vercel address, no trailing slash)
- **Vercel (web):** Root Directory `apps/web`. Environment: `API_URL` (the Render address, no trailing slash) and `ENABLE_EXPERIMENTAL_COREPACK=1`. The build stops with a clear message if `API_URL` is missing.
- **MongoDB Atlas:** Network Access must allow the Render server's address.
- Optional Stripe webhook: point it at `<API address>/api/v1/payments/webhook` and set `STRIPE_WEBHOOK_SECRET`. Without it, a payment is still confirmed when the patient returns to the site.

## Security

- Passwords hashed with `bcryptjs`; login token in an HttpOnly, SameSite=Lax cookie (Secure in production)
- Every request body, query and form is checked with Zod schemas from the shared package, on both the browser and the server
- Roles are enforced in Express middleware on every protected route, not only hidden in the interface
- `helmet` headers, rate limiting, and a stricter limit on failed logins
- Requests that change data are refused unless they come from the website's own address
- Only `https` links are accepted for images and license documents
- Card details are entered on Stripe's page and never reach this server
- Secrets live only in environment variables. Only `.env.example` (fake values) is committed

## Not built yet

Be aware of these gaps against the assignment brief:

- Google login
- A language-model (LLM) version of the health assistant. The current one is keyword-based, and its word lists are in `apps/api/src/services/symptom-matcher.ts`
- Prescriptions, doctor notes and attendance marking
- Admin management of departments (the list is fixed in the code)
- Dark mode, PDF invoice and wishlist (optional extras)
