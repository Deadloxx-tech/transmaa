# Transmaa — Pure MERN SaaS Logistics Platform

## Stack
- **M**ongoDB (any local or Atlas)
- **E**xpress + Node.js (backend, port 8001)
- **R**eact 19 + Tailwind + Framer Motion (frontend, port 3000)
- **N**ode.js (runtime)

## Local run (4 commands)

### Prerequisites
- Node.js 18+, Yarn (`npm i -g yarn`), MongoDB 5+

```bash
# 1. Start MongoDB (skip if using Atlas)
mongod --dbpath ~/data/db &

# 2. Backend
cd backend
npm install
node server.js          # http://localhost:8001

# 3. Frontend (in a new terminal)
cd frontend
yarn install
# Edit frontend/.env: REACT_APP_BACKEND_URL=http://localhost:8001
yarn start              # http://localhost:3000
```

## Login (all seeded automatically on first boot)
- `staff@transmaa.com` · `customer@transmaa.com` · `driver@transmaa.com`
- Password for all: **`Password@123`**

## Project structure (pure MERN — no Python)
```
transmaa-project/
├── frontend/         React 19 SPA
│   ├── src/
│   │   ├── pages/    Landing (cinematic), AuthPage, Customer/Driver/Staff dashboards, Marketplace, TrackPublic
│   │   ├── components/  Navbar, Footer, ui/*
│   │   └── lib/      api.js (axios), auth.jsx (JWT context)
│   ├── package.json, tailwind.config.js, craco.config.js, .env
│   └── public/
└── backend/          Node/Express API
    ├── server.js     All routes: /api/auth, /api/orders, /api/drivers, /api/marketplace, /api/enquiries, /api/track, /api/stats
    ├── models.js     Mongoose schemas: User, Order, MarketplaceListing, Enquiry, Otp
    ├── auth.js       JWT signing + authRequired / roleRequired middleware
    ├── package.json
    └── .env          Twilio, SendGrid, Cloudinary, Google Maps keys (provided)
```

## API summary
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | — | Create user (role: customer/driver/staff) |
| POST | /api/auth/login | — | Sign in, returns JWT |
| GET | /api/auth/me | Bearer | Current user (incl. driverProfile) |
| POST | /api/otp/send | — | Twilio OTP send |
| POST | /api/orders | Customer | Book a truck |
| GET | /api/orders | Any | List by role |
| GET | /api/orders/available | Driver | Verified loads waiting |
| GET | /api/orders/all | Staff | All orders |
| PATCH | /api/orders/:id/verify | Staff | Accept/reject load |
| PATCH | /api/orders/:id/accept | Driver | Accept a load |
| PATCH | /api/orders/:id/status | Driver | picked_up / on_the_way / delivered |
| POST | /api/track | — | Public tracking by AWB / order / phone |
| POST | /api/drivers/profile | Driver | KYC submit |
| GET/PATCH | /api/drivers[:id/verify] | Staff | List / approve drivers |
| POST/GET | /api/marketplace/listings | — | Buy / sell vehicles |
| POST | /api/enquiries | — | Finance / insurance enquiry |
| GET | /api/stats/dashboard | Bearer | Role-based counters |

## Production deploy
1. `cd backend && npm ci --production && pm2 start server.js --name transmaa`
2. `cd frontend && yarn build` → serve `build/` via nginx or Vercel/Netlify
3. Point frontend `REACT_APP_BACKEND_URL` to your backend host
4. Use MongoDB Atlas for managed DB
