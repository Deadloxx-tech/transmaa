# Transmaa — SaaS Logistics Platform (MERN)

## Problem statement (verbatim)
Analyze the Transmaa PDF + reference image. Build a fully working SaaS logistics website in MERN stack (React + Node/Express + MongoDB) with premium UI, story-driven scrolling, sliding components, reel-like moving banner, full workflow per PDF. Do NOT use Shopify signup. Provided keys: Twilio, SendGrid, Cloudinary, Google Maps, Sentry. Internship project.

## Architecture
- **Frontend**: React 19 + React Router 7 + Tailwind + Framer Motion + Phosphor Icons + react-fast-marquee. Path: `/app/frontend`
- **Backend (M-E-N)**: Node.js + Express + Mongoose. Path: `/app/server-node` (internal port 8002).
- **Proxy**: FastAPI shim at `/app/backend/server.py` forwards all `/api/*` from platform port 8001 → Node on 8002 (required because supervisor config is read-only).
- **DB**: Local MongoDB, DB name `transmaa`.

## User personas
1. **Customer** — books trucks, tracks orders.
2. **Driver** — browses verified loads, accepts, updates delivery status.
3. **Staff/Admin** — verifies loads, approves drivers, manages enquiries.
4. **Public visitors** — track by AWB / Order ID / Mobile.

## Core requirements (from PDF)
- Multi-role auth (email/password, JWT)
- Load booking flow (pickup, drop, goods, truck, schedule)
- Staff verification (accept/reject with reason)
- Driver acceptance + status timeline (Waiting → Verified → Accepted → Picked Up → On the Way → Delivered)
- Public order tracking (AWB / Order ID / Phone)
- Marketplace to Buy / Sell commercial vehicles
- Finance & Insurance enquiry
- Twilio SMS OTP (endpoint ready; falls back to devCode when Twilio fails)
- SendGrid email notifications on status change
- Google Maps embed for pickup/drop route preview

## Delivered — 2026-01
- ✅ **CINEMATIC v2 landing page** — scroll-driven story with 4 pinned chapters (Scania sunset → highway → Lamborghini → warehouse), massive kinetic typography (MOVE · SHIP · DELIVER outline + orange serif), animated aurora blobs, film-grain overlay, magnetic buttons, custom cinema cursor, scroll progress bar, parallax truck showroom, counter animations, stylish Fraunces italic accents alongside Unbounded display font
- ✅ Premium dark landing page: Unbounded/Manrope/Fraunces fonts, orange industrial palette, story-scroll sections, reel marquee banner, two-panel auth card (FOR BUSINESS + FOR ORDER TRACKING) matching the reference image (no Shopify)
- ✅ Multi-role Auth (register + login + JWT + demo shortcuts)
- ✅ Customer dashboard + Book Order (3-step) + Order Detail with timeline
- ✅ Driver dashboard (available loads + my orders + status updates)
- ✅ Staff/Admin dashboard (order verification + driver KYC + enquiry management)
- ✅ Marketplace listing grid + detail page + interest capture
- ✅ Sell Vehicle form
- ✅ Finance & Insurance enquiry
- ✅ Public tracking page (AWB / Order / Phone)
- ✅ Auto seed data on first boot (3 users + 3 listings + 1 sample order)
- ✅ Node/Express with Mongoose models, JWT auth middleware, role-based route guards

## Verified
- All backend flows via curl (register/login, order create → verify → accept → update)
- Landing page renders with hero + auth card + reel + all sections
- Frontend routing across public + role-guarded routes

## Backlog / Next
- P1: Actual Twilio OTP integration in auth flow (endpoints exist; UI hookup pending)
- P1: SendGrid emails firing on all status changes (currently only on verify)
- P1: Cloudinary image upload for driver KYC docs & marketplace listings
- P2: Google OAuth ("Google" button on auth card currently opens standard auth)
- P2: Advanced Google Maps with autocomplete (currently city-based dropdown + embedded route)
- P2: Redis session cache (Upstash key provided)
- P2: Sentry error monitoring wiring

## Enhancement idea (revenue lever)
Add a **Pay Advance / Full via UPI/Razorpay** step during booking with a 5% platform commission auto-settled → converts casual visitors into paying customers instantly.
