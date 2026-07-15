# Transmaa — Complete Build Guide

> A full-stack MERN SaaS logistics platform (like Porter / Shiprocket for freight).
> This document explains **every architectural, data, and code decision** so any
> developer — or another AI agent — can rebuild, extend, or debug the project.

---

## Table of Contents

1. [What is Transmaa?](#1-what-is-transmaa)
2. [Business Logic (from the PDF)](#2-business-logic-from-the-pdf)
3. [User Roles](#3-user-roles)
4. [Tech Stack & Why](#4-tech-stack--why)
5. [Repository Layout](#5-repository-layout)
6. [Backend Deep Dive](#6-backend-deep-dive)
   - 6.1 MongoDB Schemas
   - 6.2 Authentication Flow (JWT)
   - 6.3 Middleware
   - 6.4 API Endpoints — every route explained
   - 6.5 External Integrations
   - 6.6 Auto-Seeding
7. [Frontend Deep Dive](#7-frontend-deep-dive)
   - 7.1 React Router & Role Guards
   - 7.2 Auth Context
   - 7.3 API Client
   - 7.4 Cinematic Landing Page (anatomy of every section)
   - 7.5 Auth Page
   - 7.6 Customer Journey
   - 7.7 Driver Journey
   - 7.8 Staff / Admin Journey
   - 7.9 Marketplace & Ancillary Pages
   - 7.10 Styling System
8. [End-to-End Data Flow](#8-end-to-end-data-flow)
9. [Environment Variables](#9-environment-variables)
10. [Run Locally from Zero](#10-run-locally-from-zero)
11. [Deployment](#11-deployment)
12. [How to Extend](#12-how-to-extend)
13. [Debugging & Common Issues](#13-debugging--common-issues)
14. [Design Decisions & Trade-offs](#14-design-decisions--trade-offs)

---

## 1. What is Transmaa?

Transmaa is a truck-logistics marketplace. A **Customer** posts a load
(pickup, drop, goods, truck-type, date). **Staff/Admin** reviews and verifies
the load. A **verified Driver** on that route accepts it and drives it to
delivery. Every state change is a timeline event. The app also has a
**Marketplace** (buy/sell commercial vehicles) and **Finance/Insurance**
lead-capture forms.

Think **Porter + OLX-for-trucks + a mini fintech lead form**, all in one SaaS.

---

## 2. Business Logic (from the PDF)

The PDF describes four sequential workflows:

### 2a. Booking workflow (Customer)
1. Log in / register.
2. Enter pickup + drop, choose goods type, weight, truck category, date & time.
3. Backend calculates distance (haversine) and estimated price
   (`priceFor(distanceKm, truckType)` — see `backend/server.js`).
4. Order is stored with `status = "waiting_verification"` and a public
   AWB tracking code (e.g. `TRM5BD1F15012`).

### 2b. Verification workflow (Staff)
1. Staff views all `waiting_verification` orders.
2. Approves (status → `verified`) or rejects (status → `rejected` + reason).
3. On approval, SendGrid emails the customer (best-effort).

### 2c. Acceptance & Delivery workflow (Driver)
1. Verified drivers see all `verified` unassigned loads.
2. A driver clicks *Accept* → order becomes `accepted` and gets a `driverId`.
3. Driver progresses statuses: `picked_up` → `on_the_way` → `delivered`.
4. Every transition appends a `timeline` entry `{ status, at, by, note }`.

### 2d. Ancillary
- **Marketplace listings**: anyone signed in can post a commercial vehicle
  for sale. Buyers submit an interest form.
- **Finance / Insurance**: unauthenticated lead-capture. Staff can view all
  enquiries in the admin console.

### 2e. Public tracking
A public form (`/track`) lets anyone look up orders by AWB / Order-ID /
customer phone. No auth required.

---

## 3. User Roles

| Role      | Register? | Can Book? | Can Verify? | Can Accept? |
|-----------|-----------|-----------|-------------|-------------|
| Customer  | Yes       | ✅        | ❌          | ❌          |
| Driver    | Yes (needs KYC approval) | ❌ | ❌ | ✅ (only if `driverProfile.verificationStatus === 'approved'`) |
| Staff     | Yes       | ❌        | ✅          | ❌          |

Role is stored on the user document (`user.role`). All backend routes are
guarded by `roleRequired(...roles)` middleware.

---

## 4. Tech Stack & Why

| Layer     | Choice                         | Rationale |
|-----------|--------------------------------|-----------|
| DB        | **MongoDB**                    | Flexible schema for evolving marketplace + orders. Mongoose gives lightweight schema validation. |
| Backend   | **Node.js + Express**          | Requested MERN stack. Express is dead-simple to structure a REST API in one file (`server.js`). |
| ODM       | **Mongoose**                   | Schemas defined once, reusable across all routes. |
| Auth      | **JWT (jsonwebtoken)**         | Stateless, ideal for SPA. Token stored in `localStorage`. |
| Password  | **bcryptjs**                   | Standard salted hashing. |
| Frontend  | **React 19 + React Router 7**  | Modern SPA. Craco used for path aliases. |
| Styling   | **Tailwind CSS + CSS-in-file** | Utility-first for speed; custom `index.css` for cinematic touches. |
| Animation | **Framer Motion + react-fast-marquee** | Scroll-driven cinematic landing; marquee is a plug-and-play component. |
| Icons     | **@phosphor-icons/react**      | Duotone/outline set; better than Lucide for logistics vibe. |
| HTTP      | **Axios**                      | Interceptor pattern for attaching JWT. |
| Notifications | **react-hot-toast**        | Tiny, elegant. |
| SMS       | **Twilio**                     | Industry standard; free trial keys provided. |
| Email     | **SendGrid**                   | Reliable transactional email. |
| Uploads   | **Cloudinary** (endpoint-ready)| Best free CDN for images. |
| Maps      | **Google Maps Embed API**      | Simple iframe embed for route preview. |

---

## 5. Repository Layout

```
transmaa-project/
├── HOW_TO_RUN.md          ← quick-start guide (short version)
├── BUILD_GUIDE.md         ← THIS FILE (deep reference)
├── README.md
├── design_guidelines.json ← original design brief
├── backend/               ← Node.js + Express (the whole API)
│   ├── server.js          ← every route + middleware + seed
│   ├── models.js          ← Mongoose schemas
│   ├── auth.js            ← JWT helpers + middleware
│   ├── package.json       ← npm deps
│   └── .env               ← secrets (Twilio, SendGrid, Cloudinary, Google, JWT)
├── frontend/              ← React 19 SPA
│   ├── public/            ← static assets
│   ├── src/
│   │   ├── App.js         ← <BrowserRouter> + <RoleRoute> guards
│   │   ├── index.js       ← ReactDOM entry + QueryClient
│   │   ├── index.css      ← Tailwind + cinematic CSS
│   │   ├── App.css        ← minimal (background)
│   │   ├── lib/
│   │   │   ├── api.js     ← axios instance with JWT interceptor
│   │   │   └── auth.jsx   ← AuthProvider + useAuth hook
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── ui/        ← shadcn-style primitives (untouched)
│   │   ├── pages/
│   │   │   ├── Landing.jsx        ← cinematic scroll-storytelling
│   │   │   ├── AuthPage.jsx       ← two-column register/login
│   │   │   ├── TrackPublic.jsx    ← public tracking
│   │   │   ├── Marketplace.jsx
│   │   │   ├── ListingDetail.jsx
│   │   │   ├── SellVehicle.jsx
│   │   │   ├── FinanceInsurance.jsx
│   │   │   ├── customer/
│   │   │   │   ├── CustomerDashboard.jsx
│   │   │   │   ├── BookOrder.jsx
│   │   │   │   └── OrderDetail.jsx
│   │   │   ├── driver/
│   │   │   │   └── DriverDashboard.jsx
│   │   │   └── staff/
│   │   │       └── StaffDashboard.jsx
│   │   └── constants/testIds/ ← data-testid enums
│   ├── package.json
│   ├── tailwind.config.js
│   ├── craco.config.js    ← enables `@/` path alias
│   └── .env               ← REACT_APP_BACKEND_URL
└── memory/
    ├── PRD.md
    └── test_credentials.md
```

---

## 6. Backend Deep Dive

Everything lives in **three files** — this is intentional to keep the
learning curve zero.

### 6.1 MongoDB Schemas — `backend/models.js`

Every schema uses `_id: String` (we assign a UUID) instead of Mongo's default
ObjectId. This avoids the JSON serialization footgun where ObjectId isn't
plain JSON and gives us predictable string IDs everywhere.

**User**
```js
{
  _id: uuid(),
  name, email (unique), phone, passwordHash,
  role: 'customer' | 'driver' | 'staff',
  driverProfile: {                                // only populated when role=driver
    licenseNumber, experienceYears,
    vehicleType, vehicleNumber, vehicleCapacity,
    documents: [String],                          // Cloudinary URLs
    verificationStatus: 'pending' | 'approved' | 'rejected',
    rejectionReason, isAvailable, currentLocation,
  },
  createdAt,
}
```

**Order**
```js
{
  _id: uuid(),
  awb: 'TRM' + 10-hex-uppercase,                 // public tracking code
  customerId: String (User._id),
  driverId: String | null,
  pickup:  { address, city, lat, lng },
  drop:    { address, city, lat, lng },
  goodsType, goodsWeight,
  truckType,                                     // 'Mini Truck' | 'Tempo' | 'LCV' | 'Container' | 'Trailer'
  shiftDate, shiftTime,
  distanceKm,                                    // computed via haversine()
  estimatedPrice, finalPrice,
  status: 'waiting_verification' | 'verified' | 'rejected' |
          'accepted' | 'picked_up' | 'on_the_way' | 'delivered' | 'cancelled',
  rejectionReason,
  timeline: [{ status, at, by, note }],          // append-only audit log
  createdAt,
}
```

**MarketplaceListing** — vehicles for sale (`sellerId`, `sellerName`,
`sellerPhone`, make/model/year/price/rcNumber/kmDriven, `imageUrls`, status).

**Enquiry** — finance / insurance / listing-interest leads
(`type`, name/phone/email, `status: 'new' | 'contacted' | 'closed'`).

**Otp** — Twilio phone-verification codes (`phone`, `code`, `expiresAt`, `used`).

### 6.2 Authentication Flow (JWT) — `backend/auth.js`

```js
signToken(user) → jwt.sign(
  { sub: user._id, role: user.role, name: user.name },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
)
```

Client stores this token in `localStorage.trm_token`. Every axios request
gets `Authorization: Bearer <token>` via an interceptor.

**Server verifies on every guarded route:**
```js
async function authRequired(req, res, next) {
  const token = req.headers.authorization?.slice(7);   // strip "Bearer "
  const payload = jwt.verify(token, JWT_SECRET);
  req.user = await User.findById(payload.sub);         // full user doc
  next();
}
```

`req.user` is the entire hydrated Mongoose document, giving downstream
handlers access to `driverProfile`, etc.

### 6.3 Middleware Stack (in order)

```js
app.use(cors({ origin: '*', credentials: true }));  // permissive; tighten in prod
app.use(express.json({ limit: '10mb' }));
```

Then per-route:
- `authRequired` — verifies JWT, populates `req.user`.
- `roleRequired('staff')` — returns 403 if role mismatch.

### 6.4 API Endpoints — every route explained

Every route is prefixed with **`/api/`**. Full list:

| Method | Path | Auth | Body / Query | Description |
|---|---|---|---|---|
| GET | `/api/health` | — | — | Liveness ping. Returns `{ ok: true }`. |
| **AUTH** | | | | |
| POST | `/api/auth/register` | — | `{ name, email, phone, password, role }` | Creates user; hashes password; returns JWT. |
| POST | `/api/auth/login` | — | `{ email, password }` | Verifies bcrypt hash; returns JWT + full user (including `driverProfile`). |
| GET | `/api/auth/me` | Bearer | — | Returns the current user hydrated with `driverProfile`. |
| **OTP** | | | | |
| POST | `/api/otp/send` | — | `{ phone }` | Generates 6-digit code, stores in Mongo with 5-min TTL, attempts Twilio SMS. If Twilio fails, returns `devCode` (dev-only). |
| POST | `/api/otp/verify` | — | `{ phone, code }` | Marks OTP `used=true` if valid & unexpired. |
| **ORDERS** | | | | |
| POST | `/api/orders` | Customer | `{ pickup, drop, goodsType, goodsWeight, truckType, shiftDate, shiftTime }` | Creates order. Computes `distanceKm` via haversine and `estimatedPrice` (base rate × km). |
| GET | `/api/orders` | Any | — | Lists orders scoped to role (customer sees own, driver sees own, staff sees own filter). |
| GET | `/api/orders/available` | Driver | — | Verified orders without a `driverId`. |
| GET | `/api/orders/all` | Staff | — | All orders. |
| GET | `/api/orders/:id` | Bearer | — | Single order. |
| PATCH | `/api/orders/:id/verify` | Staff | `{ decision: 'accept'\|'reject', reason? }` | Sets status to `verified` or `rejected`. Appends timeline. Emails customer via SendGrid best-effort. |
| PATCH | `/api/orders/:id/accept` | Driver | — | Sets `driverId`, `status='accepted'`, `finalPrice=estimatedPrice`. |
| PATCH | `/api/orders/:id/status` | Driver | `{ status: 'picked_up'\|'on_the_way'\|'delivered' }` | Progresses status. Only the assigned driver can update. |
| **DRIVERS** | | | | |
| POST | `/api/drivers/profile` | Driver | `{ licenseNumber, experienceYears, vehicleType, vehicleNumber, vehicleCapacity, documents }` | Upserts KYC into `driverProfile`; resets `verificationStatus` to `pending`. |
| GET | `/api/drivers` | Staff | — | Lists all drivers with KYC state. |
| PATCH | `/api/drivers/:id/verify` | Staff | `{ decision: 'approve'\|'reject', reason? }` | Approves / rejects driver KYC. |
| **MARKETPLACE** | | | | |
| POST | `/api/marketplace/listings` | Bearer | `{ vehicleType, make, model, year, price, rcNumber, kmDriven, description, imageUrls }` | Creates a listing tied to `req.user`. |
| GET | `/api/marketplace/listings` | — | — | Public list (only `status='active'`). |
| GET | `/api/marketplace/listings/:id` | — | — | Single listing. |
| POST | `/api/marketplace/listings/:id/interest` | — | `{ name, phone, email, message }` | Records a listing-interest enquiry. |
| **ENQUIRIES** | | | | |
| POST | `/api/enquiries` | — | `{ type: 'finance'\|'insurance', name, phone, email, vehicleType, rcNumber, message }` | Lead capture. |
| GET | `/api/enquiries` | Staff | — | List all. |
| PATCH | `/api/enquiries/:id` | Staff | `{ status }` | Update lead status. |
| **STATS** | | | | |
| GET | `/api/stats/dashboard` | Bearer | — | Role-aware counters (staff sees total/waiting/verified/delivered/drivers/listings; customer sees own totals; driver sees own totals + available). |
| **TRACK** | | | | |
| POST | `/api/track` | — | `{ mode: 'awb'\|'order'\|'phone', value }` | Public tracking lookup. |

**Pricing formula** (in `priceFor` inside `server.js`):
```js
base = { 'Mini Truck': 15, 'Tempo': 22, 'LCV': 28, 'Container': 45, 'Trailer': 65 } // ₹ per km
price = max(500, distanceKm * base[truckType])
```

**Haversine distance** — implemented inline (`hav(a, b)`). Falls back to 100 km if coords missing.

### 6.5 External Integrations

Everything is initialized *best-effort* — a failure won't crash the server.

**Twilio SMS** (`/api/otp/send`)
```js
const twilioClient = twilio(SID, TOKEN);
await twilioClient.messages.create({
  body: `Your Transmaa OTP is ${code}. Valid for 5 mins.`,
  from: TWILIO_PHONE_NUMBER,
  to: phone.startsWith('+') ? phone : `+91${phone}`,
});
```
If Twilio credentials are missing or send fails, we still store the OTP in
Mongo and return `devCode` so devs can test locally.

**SendGrid Email** (called from `/api/orders/:id/verify`)
```js
sgMail.setApiKey(SENDGRID_API_KEY);
await sgMail.send({ to, from: NOTIFICATION_FROM_EMAIL, subject, text });
```

**Cloudinary** — SDK is `require`d and `.env` has the keys, but the upload
endpoint is **not yet wired** into a frontend form. When you add it,
initialize once:
```js
cloudinary.config({ cloud_name, api_key, api_secret });
const result = await cloudinary.uploader.upload(file, { folder: 'transmaa' });
```

**Google Maps** — used purely on the frontend as an iframe embed
(`src="https://www.google.com/maps/embed/v1/directions?..."`). No server-side
call needed.

### 6.6 Auto-Seeding

On first boot, `server.js`'s `seed()` runs if `User.countDocuments() === 0`:

- Creates staff / customer / driver users (all `Password@123`, bcrypt-hashed).
- Marks the driver's `verificationStatus = 'approved'` so KYC gate is off.
- Adds 3 marketplace listings.
- Creates one waiting-verification sample order.

This lets you clone the repo, `node server.js`, and immediately test the
full flow without setup.

---

## 7. Frontend Deep Dive

### 7.1 React Router & Role Guards — `src/App.js`

```jsx
<BrowserRouter>
  <Route path="/"                element={<Landing />} />
  <Route path="/auth"            element={<AuthPage />} />
  <Route path="/track"           element={<TrackPublic />} />
  <Route path="/marketplace"     element={<Marketplace />} />
  <Route path="/marketplace/:id" element={<ListingDetail />} />
  <Route path="/sell-vehicle"    element={<SellVehicle />} />
  <Route path="/finance-insurance" element={<FinanceInsurance />} />

  <Route path="/customer"        element={<RoleRoute role="customer"><CustomerDashboard /></RoleRoute>} />
  <Route path="/customer/book"   element={<RoleRoute role="customer"><BookOrder /></RoleRoute>} />
  <Route path="/customer/orders/:id" element={<RoleRoute role="customer"><OrderDetail /></RoleRoute>} />

  <Route path="/driver"          element={<RoleRoute role="driver"><DriverDashboard /></RoleRoute>} />
  <Route path="/staff"           element={<RoleRoute role="staff"><StaffDashboard /></RoleRoute>} />
</BrowserRouter>
```

`<RoleRoute>` is a 10-line component that:
1. Shows a loading state while `useAuth().loading` is true.
2. Redirects to `/auth` if user is not signed in.
3. Redirects to `/<user.role>` if the required role mismatches.

### 7.2 Auth Context — `src/lib/auth.jsx`

React Context that exposes `{ user, loading, login, register, logout }`.

- On mount: if `localStorage.trm_token` exists → `GET /api/auth/me` to hydrate `user`.
- `login(email, pw)`: POST `/api/auth/login`, save token, set user.
- `register(payload)`: POST `/api/auth/register`, save token, set user.
- `logout()`: clear token, clear user.

### 7.3 API Client — `src/lib/api.js`

```js
const api = axios.create({ baseURL: process.env.REACT_APP_BACKEND_URL + '/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('trm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

Import `api` anywhere; every request auto-attaches the JWT.

### 7.4 Cinematic Landing Page — `src/pages/Landing.jsx`

The landing page tells a **filmic story** as the user scrolls. Anatomy:

**Section-by-section breakdown**

| # | Component | What it does |
|---|-----------|--------------|
| 1 | `<CinematicCursor>` | Fixed-position 12px orange dot that grows to 48px on hover of links/buttons; blend-mode `difference` inverts under light images. |
| 2 | `<ScrollProgress>` | Fixed 3px gradient bar at the top; width = `scrollYProgress`. |
| 3 | `<Navbar>` | Sticky, backdrop-blur. |
| 4 | `<Hero>` | Reveal-mask headline "Move / anything / Anywhere in the country." Uses `Unbounded` + `Fraunces italic`. Aurora blobs (blurred colored circles) drift on CSS keyframes. Cursor-follow spotlight. Right side is the two-panel auth card (FOR BUSINESS + FOR ORDER TRACKING) — matches the original design brief. |
| 5 | `<ReelBanner>` | CSS-only marquee: alternating outlined + solid text ("live tracking · verified drivers · instant booking · …"). |
| 6 | `<KineticStrip>` | Two rows of huge outline text drifting horizontally as you scroll. Uses `useTransform(scrollYProgress, [0,1], ['5%','-30%'])`. |
| 7 | `<StoryPinned>` | The **hero of the hero**. A `sticky top-0 h-screen` inside a `400vh` parent. As user scrolls, `scrollYProgress` maps to `idx` (0–3), triggering fade+scale between four full-bleed background images (Scania, highway truck, Lamborghini, warehouse) with matching "Chapter 01–04" copy. A progress rail on the right lights up. |
| 8 | `<StatsBlock>` | Four counter cards animating with cubic easing when they enter viewport (custom `useAnimatedNumber` hook). |
| 9 | `<TruckShowroom>` | Horizontal parallax gallery: `useTransform` moves the entire flex row by 55% of section scroll. Each card is a tall aspect-ratio image with overlay text. |
| 10 | `<FeatureManifesto>` | Six feature cards on a dark gradient. `glow-card` CSS gives an animated border on hover. |
| 11 | `<TestimonialsBlock>` | `react-fast-marquee` scrolling 5-star cards with italic serif quotes. |
| 12 | `<BigCTA>` | Orange gradient card, "Move it. / Move it now." — italic Fraunces on solid orange. |
| 13 | `<Footer>` | Standard footer, 4 columns. |

**Preloading images**: on mount, `Landing.jsx` iterates through `CHAPTERS` and `TRUCKS` and creates `new Image()` objects to warm the browser cache. This eliminates flicker on the pinned section.

**Critical CSS gotcha**: `body { overflow-x: clip }` instead of `hidden`.
`overflow-x: hidden` creates a scroll container which breaks
`position: sticky` in descendants — an easy trap.

### 7.5 Auth Page — `src/pages/AuthPage.jsx`

Two columns:
- **Left (desktop only)**: brand panel with three cards summarizing each role.
- **Right**: tabs (Sign In / Register). In Register mode, an "I am a" role
  picker (customer/driver/staff) appears. Below the form is a "Try demo
  accounts" strip — one-click auto-fills the demo credentials.

Behavior:
- On successful auth, `nav(\`/\${user.role}\`)` sends the user to their
  correct dashboard.
- If `user` becomes non-null via URL params (magic link, etc.), useEffect
  redirects automatically.

### 7.6 Customer Journey

**CustomerDashboard.jsx**
- Fetches `/api/stats/dashboard` + `/api/orders` in parallel.
- Renders three stat tiles (Total / Active / Delivered).
- Lists all customer's orders as clickable cards with status chips.

**BookOrder.jsx** — 3-step booking flow (all visible on one screen for
speed; no multi-page wizard):
- Step 1: pickup city (dropdown from 8 seeded Indian cities) + free-text
  address; same for drop. Cities are hardcoded with lat/lng so we can compute distance client-side isn't needed (server does it).
- Step 2: goods type (dropdown), weight (text), truck type (image cards).
- Step 3: date + time.
- Right-hand sidebar shows a **live Google Maps embed** of the route (using
  `directions` mode with origin/destination lat/lng). Below it, the price
  hint: "Live estimate on placement. Final price locked after driver accepts."

**OrderDetail.jsx** — shows AWB, route, status chip, current price,
metadata, and a vertical timeline stepper. Steps that have `timeline`
entries render the actor + timestamp.

### 7.7 Driver Journey

**DriverDashboard.jsx**
- Fetches stats + `/api/orders/available` + `/api/orders` in parallel.
- Header shows the driver's vehicle. If `verificationStatus !== 'approved'`,
  a yellow banner explains that KYC is pending and Accept buttons are
  disabled.
- Tabs: *Available Loads* (verified orders without drivers) and *My Orders*.
- Each row has contextual action buttons:
  - Available → **Accept**
  - Accepted → **Mark Picked Up**
  - Picked Up → **On the Way**
  - On the Way → **Mark Delivered**
- After every action, `load()` refetches everything so UI reflects the new state.

### 7.8 Staff / Admin Journey

**StaffDashboard.jsx**
- Six stat cards at the top.
- Three tabs: *Orders Verification*, *Drivers KYC*, *Enquiries*.
- Orders tab: only shows Approve/Reject buttons for orders in
  `waiting_verification` state.
- Rejection uses a native `prompt()` for the reason (kept minimal on purpose).
- Drivers tab: shows KYC status chip + Approve/Reject buttons.
- Enquiries tab: read-only list of all finance/insurance/listing-interest
  submissions with status chips.

### 7.9 Marketplace & Ancillary Pages

- **Marketplace.jsx**: fetches `/api/marketplace/listings`, renders as a
  filterable grid. Filter chips derived from unique `vehicleType` values.
- **ListingDetail.jsx**: single listing + interest form. Successful submit
  hides the form and shows a green "we'll contact you" chip.
- **SellVehicle.jsx**: form to POST a new listing. Blocks non-authenticated
  users with a soft banner.
- **FinanceInsurance.jsx**: two big tab-style cards ("Vehicle Finance" /
  "Insurance"). Selecting one changes the form's `type`. Same success card
  after submit.
- **TrackPublic.jsx**: three radio modes (AWB / Order ID / Mobile). Renders
  each matched order with route, status chip, and a full timeline.

### 7.10 Styling System

**index.css** contains:

- Font imports (Unbounded, Manrope, IBM Plex Mono, Fraunces italic,
  Instrument Serif).
- CSS custom properties for colors (`--primary: #FF4500`, etc.).
- Utility classes reused everywhere: `.card`, `.card-hover`, `.chip`,
  `.chip-primary`, `.chip-ok`, `.chip-warn`, `.chip-err`, `.chip-info`,
  `.btn-primary`, `.btn-ghost`, `.input`, `.label`.
- Cinematic layer: `.cinema-cursor`, `.reveal-mask`, `.kinetic`, `.aurora`,
  `.grain`, `.spotlight`, `.marquee-v`, `.reel-track`, `.oversize-number`,
  `.serif-accent`, `.glow-card`, `.magnetic`, `.scroll-progress`,
  `.timeline-line`, `.timeline-dot`.
- Custom scrollbar (dark with orange thumb on hover).

Tailwind config is stock (comes from create-react-app + craco).

---

## 8. End-to-End Data Flow

Concrete example: customer books, staff verifies, driver delivers.

```
─────────────────────────────────────────────────────────────────────────
STEP 1 — Customer books "Hyderabad → Bengaluru" LCV load
─────────────────────────────────────────────────────────────────────────

FRONTEND (BookOrder.jsx)
  await api.post('/orders', {
    pickup: { address:'Hyderabad', city:'Hyderabad', lat:17.385, lng:78.4867 },
    drop:   { address:'Bengaluru', city:'Bengaluru', lat:12.97,  lng:77.59 },
    goodsType:'Electronics', goodsWeight:'2 Ton',
    truckType:'LCV', shiftDate:'2026-03-01', shiftTime:'09:00'
  })
                                    │ Authorization: Bearer <customer-jwt>
                                    ▼
BACKEND (server.js — POST /api/orders)
  authRequired  → req.user = <customer doc>
  roleRequired('customer') → OK
  distanceKm  = hav(pickup, drop) = 500
  estimatedPrice = priceFor(500, 'LCV') = max(500, 500*28) = 14000
  awb         = awbCode() = 'TRM<uuid-slice>'
  Order.create({ ...body, distanceKm, estimatedPrice, awb,
                 status:'waiting_verification',
                 timeline:[{status:'waiting_verification', by:req.user.name}] })
  → 201 { _id, awb, status, estimatedPrice, ... }

FRONTEND
  toast.success(`Order placed. AWB ${data.awb}`)
  nav(`/customer/orders/${data._id}`)

─────────────────────────────────────────────────────────────────────────
STEP 2 — Staff opens dashboard, approves the order
─────────────────────────────────────────────────────────────────────────

FRONTEND (StaffDashboard.jsx)
  load()  = Promise.all([
    api.get('/stats/dashboard'),      // counters
    api.get('/orders/all'),           // list
    api.get('/drivers'),              // KYC queue
    api.get('/enquiries'),            // leads
  ])
  Staff clicks "Approve"
  await api.patch(`/orders/${id}/verify`, { decision:'accept' })

BACKEND
  authRequired + roleRequired('staff')
  o.status = 'verified'
  o.timeline.push({ status:'verified', by:req.user.name, note:'Load verified by staff' })
  await o.save()
  notifyOrder(o, req.user.name)   // fire-and-forget SendGrid email

─────────────────────────────────────────────────────────────────────────
STEP 3 — Driver opens dashboard, sees the load, accepts
─────────────────────────────────────────────────────────────────────────

FRONTEND (DriverDashboard.jsx)
  api.get('/orders/available') → [orderX]
  Driver clicks "Accept" on orderX
  await api.patch(`/orders/${id}/accept`)

BACKEND
  authRequired + roleRequired('driver')
  Guard: o.status === 'verified' && !o.driverId
  o.driverId  = req.user._id
  o.status    = 'accepted'
  o.finalPrice = o.estimatedPrice
  o.timeline.push({ status:'accepted', by:req.user.name })

─────────────────────────────────────────────────────────────────────────
STEP 4 — Driver progresses status
─────────────────────────────────────────────────────────────────────────

FRONTEND → PATCH /api/orders/:id/status { status:'picked_up' }  → server appends timeline
… on_the_way → delivered

─────────────────────────────────────────────────────────────────────────
STEP 5 — Customer sees the timeline updating on OrderDetail page
─────────────────────────────────────────────────────────────────────────

  api.get(`/orders/${id}`) → returns the full doc with the updated timeline array.
  UI renders each step's actor + timestamp in the vertical stepper.
```

---

## 9. Environment Variables

### `backend/.env`
```
NODE_PORT=8001
MONGO_URL=mongodb://localhost:27017
DB_NAME=transmaa
JWT_SECRET=<change-in-prod>
JWT_EXPIRES_IN=7d
CORS_ORIGINS=*

TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1...

SENDGRID_API_KEY=SG....
NOTIFICATION_FROM_EMAIL=you@example.com

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

GOOGLE_MAPS_API_KEY=AIzaSy...
```

### `frontend/.env`
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

> When deployed, `REACT_APP_BACKEND_URL` becomes your public backend host
> (e.g. `https://api.transmaa.com`). React-scripts bakes it into the build
> at compile time, so you must `yarn build` after changing it.

---

## 10. Run Locally from Zero

### Prerequisites
- Node.js 18+
- MongoDB 5+ (local) or a MongoDB Atlas cluster
- Yarn (`npm i -g yarn`)

### Commands
```bash
# 1. MongoDB (skip if using Atlas)
mongod --dbpath ~/data/db &

# 2. Backend
cd backend
npm install
node server.js
# → "MongoDB connected: transmaa"
# → "Seeding demo data..." (first boot only)
# → "Transmaa Node API on 8001"

# 3. Frontend (new terminal)
cd frontend
yarn install
yarn start
# → opens http://localhost:3000
```

### First login
| Role     | Email                        | Password       |
|----------|------------------------------|----------------|
| Staff    | staff@transmaa.com           | Password@123   |
| Customer | customer@transmaa.com        | Password@123   |
| Driver   | driver@transmaa.com          | Password@123   |

The driver's KYC is pre-approved so you can immediately accept loads.

---

## 11. Deployment

Both backend and frontend deploy independently.

### Backend (Node) — Railway / Render / Fly.io
1. Push repo to GitHub.
2. Create a new Web Service; root dir `backend/`.
3. Build cmd: `npm install`. Start cmd: `node server.js`.
4. Add env vars from `backend/.env` in the service dashboard.
5. Set `MONGO_URL` to a MongoDB Atlas connection string.
6. Set `NODE_PORT` to whatever the host expects (often auto-injected).

### Frontend (React) — Vercel / Netlify
1. Root dir `frontend/`.
2. Build cmd: `yarn build`. Output dir: `build/`.
3. Env var: `REACT_APP_BACKEND_URL=https://<your-backend-host>`.
4. Redirect all routes to `/index.html` (SPA rewrite rule).

### CORS
`server.js` currently uses `origin: '*'`. For prod, lock it to your frontend
domain:
```js
app.use(cors({ origin: 'https://transmaa.com', credentials: true }));
```

### JWT_SECRET rotation
Change `JWT_SECRET` in prod. This invalidates all issued tokens; users
re-login. Consider using a random 64-byte hex string.

---

## 12. How to Extend

### Add a new API endpoint
1. Open `backend/server.js`.
2. Copy the pattern of an existing route, e.g. `app.get('/api/foo', authRequired, roleRequired('staff'), handler)`.
3. Return JSON.
4. In the frontend, call `api.get('/foo')`.

### Add a new page
1. Create `frontend/src/pages/NewPage.jsx`.
2. Import into `App.js` and add a `<Route path="/new" element={<NewPage/>} />`.
3. Optionally wrap in `<RoleRoute>`.

### Add a new Mongoose model
1. Open `backend/models.js`.
2. Add a `mongoose.Schema({...}, { _id: false })` and `mongoose.model('Name', schema)`.
3. Export in the `module.exports` object.
4. Import wherever needed in `server.js`.

### Wire Twilio into the sign-up UI (currently deferred)
1. On sign-up form, add a **Send OTP** button that calls `/api/otp/send`.
2. Once verified via `/api/otp/verify`, allow submit of the register form.
3. Store OTP-verified state locally between steps.

### Add Cloudinary image upload
1. In `backend/server.js`, initialize Cloudinary once at the top:
   ```js
   const cloudinary = require('cloudinary').v2;
   cloudinary.config({
     cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
     api_key: process.env.CLOUDINARY_API_KEY,
     api_secret: process.env.CLOUDINARY_API_SECRET,
   });
   ```
2. Add an endpoint that returns a **signed upload preset** (unsigned uploads
   from the browser are simpler for POC):
   ```js
   app.get('/api/upload/signature', authRequired, (req, res) => {
     const timestamp = Math.round(Date.now() / 1000);
     const signature = cloudinary.utils.api_sign_request({ timestamp, folder: 'transmaa' }, process.env.CLOUDINARY_API_SECRET);
     res.json({ timestamp, signature, apiKey: process.env.CLOUDINARY_API_KEY, cloudName: process.env.CLOUDINARY_CLOUD_NAME });
   });
   ```
3. On the frontend, POST files directly to
   `https://api.cloudinary.com/v1_1/{cloudName}/image/upload` with the
   signature.
4. Save returned URLs into `imageUrls` / `documents`.

---

## 13. Debugging & Common Issues

**Issue: `MongoDB not connected` on boot**
→ Ensure `mongod` is running (`ps aux | grep mongod`) or `MONGO_URL` points to a reachable Atlas cluster.

**Issue: `driver.driverProfile` is undefined on driver dashboard**
→ Historic bug — login response used to omit `driverProfile`. Fixed by
returning the full profile in `/api/auth/login`. If you see this again,
verify `server.js`'s login handler includes `driverProfile: user.driverProfile`.

**Issue: sticky sections don't stick**
→ Look for `overflow-x: hidden` on any ancestor (including `<body>`).
Change to `overflow-x: clip`. `hidden` creates a scroll context that
breaks `position: sticky`.

**Issue: `The Accept button is disabled` on driver dashboard**
→ Check `user.driverProfile.verificationStatus`. Must be `'approved'`.
Log in as staff and approve the driver via the *Drivers KYC* tab.

**Issue: Twilio 401 error**
→ Trial credentials only allow SMS to verified numbers. Add your test
number in the Twilio console under *Verified Caller IDs*.

**Issue: Frontend build fails with `Cannot resolve '@/lib/api'`**
→ Craco's alias plugin needs `craco.config.js` in place. Ensure
`jsconfig.json` also has `"paths": { "@/*": ["src/*"] }`.

---

## 14. Design Decisions & Trade-offs

**Why a single `server.js` file?**
Explicit trade-off for teachability. 500-line-single-file is easier to
read than a split MVC layout for a demo. When it grows beyond ~1200 lines,
refactor into `routes/`, `controllers/`, `services/`.

**Why `_id: String` instead of ObjectId?**
Avoids the JSON serialization / hydration friction that ObjectId brings.
Every record gets a UUID we control end-to-end. Cost: 24-byte string vs
12-byte binary — negligible.

**Why store JWT in localStorage?**
Simplest UX for an SPA. Susceptible to XSS if the app ever renders raw
user HTML — which it doesn't. Prod hardening: move to httpOnly cookies +
CSRF token.

**Why role-based routes on frontend + backend?**
Defense in depth. Frontend guards the UX (no flashing of unauthorized
screens). Backend guards data (real security). Never trust only the frontend.

**Why hardcode city coords?**
Booking form UX benefit — instant distance/price estimate without an
extra Places API call. Trade-off: only 8 cities work out-of-the-box; add
Places Autocomplete when you're ready to go pan-India.

**Why the FastAPI adapter file existed?**
Only for the Emergent hosting sandbox where supervisor is read-only and
must boot `uvicorn`. `server.py` immediately `os.execvp`s Node, so port
8001 is served by Express with zero Python in the request path. When you
deploy anywhere else, delete `server.py` entirely and run `node server.js`.

---

## Appendix A — Full seed data

Reproducible via `backend/server.js#seed()`:

```
Users
  Admin Staff       staff@transmaa.com     staff
  Ravi Kumar        customer@transmaa.com  customer
  Suresh Yadav      driver@transmaa.com    driver (LCV, KYC=approved)

Listings
  Tata Ace Gold  2021  ₹4,25,000  Mini Truck
  Mahindra Bolero Pickup  2020  ₹6,50,000  LCV
  Ashok Leyland Dost+  2022  ₹7,80,000  LCV

Order (sample)
  Sircilla → Hitech City Hyderabad  Mini Truck  1 Ton
  distanceKm 150  estimatedPrice ₹2500  status: waiting_verification
```

---

## Appendix B — Package versions to pin (as of build)

**Backend**
```
express ^4  mongoose ^8  jsonwebtoken ^9  bcryptjs ^2  twilio ^5
@sendgrid/mail ^8  cloudinary ^2  uuid ^9  dotenv ^16  cors ^2  axios ^1
```

**Frontend (top of package.json)**
```
react 19.0.0  react-router-dom 7.15.0  axios 1.16.0
framer-motion 11.18.0  react-fast-marquee 1.6.5
@phosphor-icons/react (latest)  react-hot-toast 2.6.0
tailwindcss 3.4.17  @studio-freight/lenis (installed but unused)
```

---

## Appendix C — File-by-file line count (helps orient)

```
backend/server.js       ~500 lines  ← all API + seed
backend/models.js       ~80 lines
backend/auth.js         ~35 lines
frontend/src/App.js     ~55 lines
frontend/src/pages/Landing.jsx  ~600 lines (largest — cinematic composition)
frontend/src/pages/AuthPage.jsx ~155 lines
frontend/src/pages/customer/*.jsx  ~100–180 lines each
frontend/src/pages/driver/DriverDashboard.jsx  ~120 lines
frontend/src/pages/staff/StaffDashboard.jsx  ~155 lines
frontend/src/pages/Marketplace.jsx  ~65 lines
frontend/src/pages/ListingDetail.jsx  ~75 lines
frontend/src/pages/SellVehicle.jsx  ~55 lines
frontend/src/pages/FinanceInsurance.jsx  ~75 lines
frontend/src/pages/TrackPublic.jsx  ~95 lines
frontend/src/lib/api.js  ~15 lines
frontend/src/lib/auth.jsx  ~40 lines
frontend/src/index.css  ~330 lines (fonts + utilities + cinematic)
```

**Total core project code: ~2500 lines. Fully readable in one afternoon.**

---

*Made with Emergent · Transmaa is a demo project. Adapt freely.*
