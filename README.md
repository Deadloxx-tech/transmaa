# Here are your Instructions
"# transmaa" 
"# transmaa" 
<div align="center">

# 🚛 Transmaa

### Enterprise-Grade MERN SaaS Logistics & Freight Management Platform

**Book trucks. Track loads. Manage fleets. Trade commercial vehicles. All in one dashboard.**

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-3ddc84?style=for-the-badge&logo=mongodb&logoColor=white)](#-tech-stack)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](#-license)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-brightgreen?style=for-the-badge)](#-contributing)
[![Made with Love](https://img.shields.io/badge/Made%20with-%E2%9D%A4-red?style=for-the-badge)](#-author)

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)](#)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)](#)
[![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)](#)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](#)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](#)
[![JWT](https://img.shields.io/badge/Auth-JWT-black?style=flat-square&logo=jsonwebtokens)](#)

[Live Demo](#) · [Report Bug](https://github.com/Deadloxx-tech/transmaa/issues) · [Request Feature](https://github.com/Deadloxx-tech/transmaa/issues) · [Documentation](#-documentation)

</div>

---

## 📋 Table of Contents

<details open>
<summary>Click to expand/collapse</summary>

- [About the Project](#-about-the-project)
- [Why Transmaa?](#-why-transmaa)
- [System Architecture](#-system-architecture)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the App](#running-the-app)
- [Demo Accounts](#-demo-accounts)
- [User Roles & Permissions](#-user-roles--permissions)
- [Core Modules](#-core-modules)
- [API Overview](#-api-overview)
- [Database Schema (High Level)](#-database-schema-high-level)
- [Order Lifecycle](#-order-lifecycle)
- [Screens & Previews](#-screens--previews)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [Security](#-security)
- [FAQ](#-faq)
- [License](#-license)
- [Author](#-author)
- [Support the Project](#-support-the-project)

</details>

---

## 📖 About the Project

**Transmaa** is a full-stack, multi-tenant SaaS platform designed for the logistics and freight industry. It connects three key actors — **customers**, **drivers**, and **staff/admins** — on a single platform where truck loads can be booked, tracked, verified, and delivered end-to-end. Beyond logistics, Transmaa also powers a **commercial vehicle marketplace** with finance and insurance lead generation, making it a one-stop hub for anyone in the transport and trucking business.

Built entirely on the **MERN stack** (MongoDB, Express.js, React, Node.js), Transmaa is designed to be modular, scalable, and production-ready — with role-based access control, secure JWT authentication, and clean separation between frontend and backend services.

> 💡 **Use case:** A shipping business needs to book a truck load, assign a verified driver, track the shipment live via AWB/Order ID, and give the customer full visibility — while staff handles verification and dispute resolution in the background. Transmaa handles all of that in one system.

---

## 🎯 Why Transmaa?

| Problem in Traditional Logistics | How Transmaa Solves It |
|---|---|
| 📞 Manual booking over phone calls | Self-serve online truck booking dashboard |
| 🕵️ No shipment visibility for customers | Real-time order tracking via AWB / Order ID / Mobile Number |
| 📝 Paper-based driver verification | Digital Driver KYC workflow |
| 🚫 No unified vehicle marketplace | Built-in buy/sell platform for commercial vehicles |
| 💸 Disconnected finance/insurance leads | Integrated finance & insurance enquiry management |
| 🔐 Weak access control | Full role-based JWT authentication (Customer / Driver / Staff) |

---

## 🏗 System Architecture

```mermaid
graph TD
    A[React 19 Frontend<br/>Tailwind + Framer Motion] -->|Axios / REST API| B[Express.js Backend]
    B --> C[JWT Auth Middleware]
    B --> D[MongoDB via Mongoose]
    B --> E[Twilio<br/>SMS/OTP]
    B --> F[SendGrid<br/>Email Notifications]
    B --> G[Cloudinary<br/>Media Storage]
    B --> H[Google Maps API<br/>Location & Tracking]

    subgraph Roles
    R1[Customer]
    R2[Driver]
    R3[Staff/Admin]
    end

    R1 --> A
    R2 --> A
    R3 --> A
```

**Flow:** The React frontend communicates with the Express backend exclusively through a REST API secured by JWT tokens. Role-based middleware gates access to routes, while MongoDB (via Mongoose ODM) persists users, orders, vehicles, and leads. Third-party services (Twilio, SendGrid, Cloudinary, Google Maps) are called server-side to keep API keys secure.

---

## ✨ Features

### 👤 Multi-Role Authentication
- Secure registration & login for **Customer**, **Driver**, and **Staff/Admin**
- **JWT-based** stateless authentication
- Password hashing with **bcrypt**
- **Role-based route protection** on both frontend and backend
- Session persistence and token refresh handling

### 📦 Logistics Management
- 🚚 Book truck loads with pickup/drop details
- 🔍 Live order tracking with status timeline
- 🧑‍✈️ Driver assignment engine
- 📅 Delivery timeline with milestone updates
- ✅ Staff-side order verification workflow
- 🔄 Real-time status updates (Booked → Assigned → In Transit → Delivered)

### 🚛 Marketplace
- 🛒 Buy commercial vehicles (trucks, trailers, containers)
- 🏷️ Sell/list your own commercial vehicles
- 📋 Rich vehicle detail pages (specs, images, pricing)
- 📩 Buyer interest capture forms routed to sellers/staff

### 💰 Finance & Insurance
- 🏦 Vehicle finance enquiry submission & management
- 🛡️ Insurance lead capture and tracking
- 📊 Staff dashboard to manage and follow up on leads

### 📍 Public Tracking
No login required — track any shipment using:
- **AWB Number**
- **Order ID**
- **Registered Mobile Number**

### 🧾 Driver KYC
- Document upload for license, RC, and ID proof
- Staff-side approval/rejection workflow
- KYC status visibility for drivers

---

## 🛠 Tech Stack

<table>
<tr>
<td valign="top" width="50%">

**Frontend**
| Tech | Purpose |
|---|---|
| React 19 | UI library |
| React Router | Client-side routing |
| Tailwind CSS | Utility-first styling |
| Framer Motion | Animations & transitions |
| Axios | HTTP client |

</td>
<td valign="top" width="50%">

**Backend**
| Tech | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js | REST API framework |
| MongoDB | NoSQL database |
| Mongoose | ODM for MongoDB |
| JWT | Authentication tokens |
| bcrypt | Password hashing |

</td>
</tr>
</table>

**Third-Party Integrations**

| Service | Used For |
|---|---|
| 🔔 Twilio | SMS notifications & OTP verification |
| 📧 SendGrid | Transactional email delivery |
| ☁️ Cloudinary | Image/document storage (vehicle photos, KYC docs) |
| 🗺️ Google Maps | Location input, route display, live tracking UI |

---

## 📂 Project Structure

```
transmaa/
│
├── backend/
│   ├── server.js          # Express app entry point
│   ├── models.js          # Mongoose schemas (User, Order, Vehicle, Lead, etc.)
│   ├── auth.js            # JWT auth & role-based middleware
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Route-level pages (Dashboards, Auth, Marketplace)
│   │   ├── context/        # Auth/role context providers
│   │   ├── services/       # Axios API layer
│   │   └── App.jsx
│   ├── public/
│   ├── package.json
│   └── tailwind.config.js
│
├── BUILD_GUIDE.md         # Step-by-step build documentation
├── HOW_TO_RUN.md          # Local run instructions
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed before you begin:

| Requirement | Minimum Version | Check Command |
|---|---|---|
| Node.js | v18+ | `node -v` |
| npm | v9+ | `npm -v` |
| MongoDB | v6+ (local or Atlas) | `mongod --version` |
| Git | any recent | `git --version` |

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/Deadloxx-tech/transmaa.git
cd transmaa
```

**2. Install backend dependencies**
```bash
cd backend
npm install
```

**3. Install frontend dependencies**
```bash
cd ../frontend
npm install
```

### Environment Variables

Create a `.env` file inside **`backend/`**:

```env
NODE_PORT=8001
MONGO_URL=mongodb://localhost:27017
DB_NAME=transmaa
JWT_SECRET=your_secret_key

# Optional integrations
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
SENDGRID_API_KEY=your_sendgrid_key
CLOUDINARY_URL=your_cloudinary_url
GOOGLE_MAPS_API_KEY=your_google_maps_key
```

Create a `.env` file inside **`frontend/`**:

```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

> ⚠️ **Never commit your `.env` files.** Add them to `.gitignore` and rotate any secrets that have been exposed publicly.

### Running the App

**Start the backend**
```bash
cd backend
node server.js
```

**Start the frontend** (in a new terminal)
```bash
cd frontend
npm start
```

| Service | URL |
|---|---|
| 🖥️ Frontend | http://localhost:3000 |
| ⚙️ Backend API | http://localhost:8001 |

---

## 👥 Demo Accounts

Use these credentials to explore each role without registering:

| Role | Email | Password |
|---|---|---|
| 🧑‍💼 Staff | `staff@transmaa.com` | `Password@123` |
| 👤 Customer | `customer@transmaa.com` | `Password@123` |
| 🚚 Driver | `driver@transmaa.com` | `Password@123` |

> 🔒 These are for local/demo environments only. Disable or remove seed accounts before deploying to production.

---

## 🔑 User Roles & Permissions

| Capability | Customer | Driver | Staff/Admin |
|---|:---:|:---:|:---:|
| Book truck loads | ✅ | ❌ | ❌ |
| Track own orders | ✅ | ✅ | ✅ |
| View assigned deliveries | ❌ | ✅ | ✅ |
| Update delivery status | ❌ | ✅ | ✅ |
| Verify/approve orders | ❌ | ❌ | ✅ |
| Manage driver KYC | ❌ | Submit only | Approve/Reject |
| List a vehicle for sale | ✅ | ✅ | ✅ |
| Manage all marketplace listings | ❌ | ❌ | ✅ |
| Manage finance/insurance leads | ❌ | ❌ | ✅ |
| Access admin dashboard | ❌ | ❌ | ✅ |

---

## 🧩 Core Modules

<details>
<summary><strong>1. Authentication Module</strong></summary>

- Registration with role selection (Customer / Driver)
- Login with JWT issuance
- Protected routes via middleware (`auth.js`)
- Password hashing via bcrypt
- Token stored client-side and attached to Axios headers
</details>

<details>
<summary><strong>2. Customer Dashboard</strong></summary>

- Book a new truck load
- View order history and live status
- Track shipments
- Submit vehicle finance/insurance enquiries
</details>

<details>
<summary><strong>3. Driver Dashboard</strong></summary>

- View assigned deliveries
- Update delivery/order status
- Submit KYC documents
- View delivery timeline and route details
</details>

<details>
<summary><strong>4. Staff/Admin Dashboard</strong></summary>

- Verify and approve bookings
- Assign drivers to orders
- Approve/reject driver KYC
- Manage marketplace listings
- Manage finance & insurance leads
- Overall platform analytics
</details>

<details>
<summary><strong>5. Marketplace Module</strong></summary>

- List a commercial vehicle for sale
- Browse/search available vehicles
- View detailed vehicle specs and images
- Submit buyer interest forms
</details>

<details>
<summary><strong>6. Public Tracking Module</strong></summary>

- No-login tracking page
- Search by AWB Number, Order ID, or Mobile Number
- Displays live status and delivery timeline
</details>

---

## 🔌 API Overview

> Base URL: `http://localhost:8001/api`

<details>
<summary><strong>Auth Routes</strong></summary>

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Login and receive JWT | Public |
| GET | `/auth/me` | Get current logged-in user | Authenticated |

</details>

<details>
<summary><strong>Order Routes</strong></summary>

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/orders` | Create a new booking | Customer |
| GET | `/orders` | List orders (role-filtered) | Authenticated |
| GET | `/orders/:id` | Get order details | Authenticated |
| PATCH | `/orders/:id/assign` | Assign a driver | Staff |
| PATCH | `/orders/:id/status` | Update order status | Driver / Staff |
| GET | `/orders/track` | Public tracking lookup | Public |

</details>

<details>
<summary><strong>Marketplace Routes</strong></summary>

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/vehicles` | List a vehicle for sale | Authenticated |
| GET | `/vehicles` | Browse listings | Public |
| GET | `/vehicles/:id` | Vehicle details | Public |
| POST | `/vehicles/:id/interest` | Submit buyer interest | Public |

</details>

<details>
<summary><strong>Finance & Insurance Routes</strong></summary>

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/finance/enquiry` | Submit finance enquiry | Authenticated |
| POST | `/insurance/lead` | Submit insurance lead | Authenticated |
| GET | `/leads` | View all leads | Staff |

</details>

> 📌 *Exact route names may vary slightly based on your implementation in `server.js` — update this section to match your actual API once finalized.*

---

## 🗄 Database Schema (High Level)

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ VEHICLE : lists
    DRIVER ||--o{ ORDER : delivers
    ORDER ||--o{ STATUS_UPDATE : has
    VEHICLE ||--o{ BUYER_INTEREST : receives
    USER ||--o{ FINANCE_ENQUIRY : submits
    USER ||--o{ INSURANCE_LEAD : submits

    USER {
        string id
        string name
        string email
        string password
        string role
    }
    ORDER {
        string id
        string awbNumber
        string customerId
        string driverId
        string status
        date createdAt
    }
    VEHICLE {
        string id
        string sellerId
        string title
        number price
        string status
    }
```

---

## 🔄 Order Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Booked
    Booked --> Verified: Staff reviews
    Verified --> DriverAssigned: Staff assigns driver
    DriverAssigned --> InTransit: Driver picks up load
    InTransit --> Delivered: Driver marks delivered
    Delivered --> [*]
    Booked --> Cancelled
    Verified --> Cancelled
    Cancelled --> [*]
```

---

## 📷 Screens & Previews

| Screen | Description |
|---|---|
| 🏠 Landing Page | Marketing homepage with CTA to book/track |
| 🔐 Login/Register | Role-aware auth screens |
| 👤 Customer Dashboard | Booking, order history, tracking |
| 🚚 Driver Dashboard | Assigned deliveries, KYC, status updates |
| 🧑‍💼 Staff Dashboard | Verification, driver assignment, leads |
| 🛒 Marketplace | Vehicle listings grid |
| 🚛 Vehicle Details | Full spec sheet, images, enquiry form |
| 📍 Order Tracking | Public AWB/Order ID/Mobile tracking |

> 🖼️ *Add actual screenshots or GIFs here once available — drop images into a `/docs/screenshots` folder and reference them like:*
> `![Customer Dashboard](./docs/screenshots/customer-dashboard.png)`

---

## 🔮 Roadmap

- [ ] 🔑 Google OAuth login
- [ ] 💳 Razorpay payment integration
- [ ] 📡 Live GPS tracking (real-time driver location)
- [ ] ☁️ Full Cloudinary media pipeline for KYC & vehicle photos
- [ ] ⚡ Redis caching for high-traffic endpoints
- [ ] 🔔 Push notifications (web + mobile)
- [ ] 🔌 Real-time updates via Socket.io
- [ ] 📱 Dedicated mobile app (React Native)
- [ ] 📊 Analytics dashboard for admins
- [ ] 🌐 Multi-language support

See the [open issues](https://github.com/Deadloxx-tech/transmaa/issues) for the full list of proposed features and known issues.

---

## 🤝 Contributing

Contributions make the open-source community amazing. Any contribution you make is **greatly appreciated**.

1. **Fork** the repository
2. **Create your feature branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit your changes**
   ```bash
   git commit -m "Add: AmazingFeature"
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Open a Pull Request**

Please make sure to:
- Follow existing code style and naming conventions
- Write clear commit messages
- Test your changes locally before submitting
- Update documentation where relevant

---

## 🔐 Security

- Passwords are hashed using **bcrypt** — never stored in plain text
- Authentication is handled via **JWT** with role claims
- Sensitive routes are protected by role-based middleware
- Environment secrets are kept out of version control via `.env`

Found a security vulnerability? Please **do not open a public issue**. Instead, report it privately by contacting the maintainer directly (see [Author](#-author)).

---

## ❓ FAQ

<details>
<summary><strong>Can I use this for a real logistics business?</strong></summary>

Yes, but review the [Roadmap](#-roadmap) first — payment integration, live GPS, and production-grade security hardening are still pending.
</details>

<details>
<summary><strong>Does it support multiple companies (multi-tenancy)?</strong></summary>

Not yet out of the box. The current model is single-tenant; multi-tenant support would require schema-level changes to scope data by organization.
</details>

<details>
<summary><strong>Can I deploy this on Vercel/Render/Railway?</strong></summary>

Yes — the frontend (React) deploys well to Vercel/Netlify, and the backend (Express + MongoDB) works on Render, Railway, or any Node-compatible host. Use MongoDB Atlas for a managed database in production.
</details>

<details>
<summary><strong>How do I reset the demo accounts?</strong></summary>

Re-run your database seed script (see `BUILD_GUIDE.md`) or manually reinsert the demo users into MongoDB.
</details>

---

## 📖 Documentation

Detailed documentation is available in:
- 📘 [`BUILD_GUIDE.md`](./BUILD_GUIDE.md) — architecture & build decisions
- 📗 [`HOW_TO_RUN.md`](./HOW_TO_RUN.md) — local setup walkthrough

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

## 👨‍💻 Author

**Papun Patra**

[![GitHub](https://img.shields.io/badge/GitHub-Deadloxx--tech-181717?style=for-the-badge&logo=github)](https://github.com/Deadloxx-tech)

---

## ⭐ Support the Project

If Transmaa helped you or inspired your own logistics platform, consider giving it a **star** ⭐ — it helps others discover the project and motivates continued development!

<div align="center">

**[⬆ Back to Top](#-transmaa)**

</div>
