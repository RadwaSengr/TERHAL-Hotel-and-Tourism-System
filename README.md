# 🏨 ترحال | TERHAL - Enterprise Hotel & Tourism Management System
### منصة ترحال المتكاملة لإدارة الفنادق والرحلات السياحية في جمهورية مصر العربية

[![Node.js Version](https://img.shields.io/badge/Node.js-18%2B%20%7C%2020%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?logo=sqlite&logoColor=white)](https://sqlite.org/)
[![Bilingual](https://img.shields.io/badge/i18n-Arabic%20(RTL)%20%7C%20English%20(LTR)-FF5A36)](/)
[![Currency](https://img.shields.io/badge/Currency-EGP%20(%D8%AC.%D9%85)-00A896)](/)
[![Tests](https://img.shields.io/badge/Tests-43%2F43%20Passing-success)](/)

**TERHAL (ترحال)** is an enterprise-grade, full-stack Hotel and Tourism Management System designed for Egypt's luxury hospitality and experiential travel sector. Built strictly with standard web technologies (**Node.js, Express.js, SQLite via `better-sqlite3`, and Vanilla HTML5/CSS3/ES6+**), it delivers zero-framework overhead, ultra-fast load times, and an enterprise architecture spanning **TPS**, **MIS**, and **DSS** layers.

---

## 🏛️ Enterprise System Layers (TPS • MIS • DSS)

```
┌────────────────────────────────────────────────────────────────────────┐
│               EXECUTIVE DECISION SUPPORT SYSTEM (DSS)                  │
│   • Executive BI Analytics & Destination Revenue Breakdown (Cairo,     │
│     Red Sea, Upper Egypt, Oasis)                                       │
│   • Interactive Chart.js Visualizations & Occupancy Split              │
│   • Comprehensive Security & Business Audit Trail                      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Aggregated KPI Feeds
┌───────────────────────────────────▼────────────────────────────────────┐
│               MANAGEMENT INFORMATION SYSTEM (MIS)                      │
│   • Central Admin Management Console (`admin.html`)                    │
│   • Hotel, Room Inventory, & Tour Packages CRUD Management             │
│   • Dynamic Promotional Code Campaign Management (Create / Toggle)     │
│   • User Accounts & Role Permissions Oversight                         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Real-Time Transaction Events
┌───────────────────────────────────▼────────────────────────────────────┐
│               TRANSACTION PROCESSING SYSTEM (TPS)                      │
│   • Live Booking Engine (Hotels & Guided Tours) with EGP Currency      │
│   • Real-Time Pricing Calculator with Tax & Discount Engine            │
│   • Multi-Channel Payment Settlement (Credit Card, Wallet, Cash)       │
│   • Official Printable E-Vouchers with Dynamic QR Verification         │
│   • Automated 48-Hour Cancellation & Refund Policy Enforcement         │
└────────────────────────────────────────────────────────────────────────┘
```

---

## ✨ Key System Features

### 1. Unified Egyptian Destination Discovery
- Seamless switching between **Hotels & Luxury Resorts** and **Guided Expeditions & Tours**.
- Instant Egyptian destination quick-filters: **Cairo & Giza, Sharm El Sheikh, Hurghada & El Gouna, Luxor, Aswan, Alexandria, and Siwa Oasis**.
- Real-time client-side search across English and Arabic names, amenities, and cities.

### 2. Realistic Egyptian Pound (EGP) Pricing & Promo Engine
- Realistic Egyptian market rates stored and calculated in **Egyptian Pounds (`EGP` / `ج.م`)**.
- Built-in universal currency formatting helper (`formatPrice(amount)`) with dynamic bilingual symbol resolution.
- Enterprise promo discount engine:
  - `TERHAL15` — **15% Off** on all Egyptian bookings.
  - `EGYPT20` — **20% Off** on premium tours and stays.
  - `SUMMER10` — **10% Off** seasonal discount.
- Strict server-side discount validation preventing tampering or replay attacks.

### 3. Role-Based Access Control (RBAC) & Authentication
- Secure JWT-based stateless authentication with password hashing via `bcryptjs`.
- Separation of privileges:
  - **Guest:** Browse catalog, view transparent pricing, calculate totals.
  - **Customer:** Reserve rooms and tours, manage personal reservations, download vouchers, cancel within policy, submit verified reviews.
  - **Admin:** Full CRUD on stays/tours/rooms/promos, system audit logs, payment audits, and executive analytics.
- Persistent single-line navigation bar automatically adapting links based on user role.

### 4. Official Printable E-Vouchers with Dynamic QR Codes
- Dedicated printable voucher screen (`voucher.html?id=XXX`) rendered with brand styling.
- Real-time client-side dynamic QR code generation encoding reservation verification data.
- Built-in `Print / Save as PDF` button with specialized `@media print` stylesheets hiding browser chrome.

### 5. Verified Guest Reviews System
- Enforces authentic guest feedback: only customers with a **confirmed booking** for a specific hotel can submit ratings and reviews.
- Prevents review manipulation and recalculates average hotel ratings dynamically.

### 6. 48-Hour Cancellation Policy Enforcement
- Enforces strict enterprise business logic: bookings can only be self-cancelled by customers if the check-in date is at least **48 hours** in the future.
- Automatically handles room inventory release (`is_available = 1`) and payment status updates (`refunded`).
- Administrators retain administrative override authority for exceptional customer care.

---

## 📂 Project Structure

```
terhal-hotel-tourism-system/
├── database/
│   ├── db.js                 # Database proxy helper
│   ├── schema.sql            # DDL normalized relational schema (8 tables)
│   └── seed.js               # Seed script with realistic Egyptian market data
├── middleware/
│   └── auth.js               # JWT verification & RBAC guard middleware
├── public/
│   ├── assets/
│   │   ├── 11.jpg            # Atmospheric Egyptian hero visual asset
│   │   └── favicon.svg       # TERHAL compass emblem SVG favicon
│   ├── css/
│   │   ├── components.css    # Cards, modals, buttons, badges, tables, KPIs
│   │   ├── layout.css        # Responsive grid, 3-zone header, responsive drawer
│   │   └── variables.css     # Design tokens, color system, dark/light themes
│   ├── js/
│   │   ├── admin.js          # Admin dashboard KPIs, Chart.js BI, CRUD, Audit
│   │   ├── api.js            # Central API client and fetch wrapper
│   │   ├── auth.js           # Session manager, role guards, dynamic navbar
│   │   ├── booking.js        # Reservation modal, date handling, live calculator
│   │   ├── i18n.js           # Bilingual translations engine (Arabic/English)
│   │   ├── qrcode.js         # QR code generator library for E-Vouchers
│   │   └── theme.js          # Dark/Light mode theme switcher
│   ├── admin.html            # Admin Control Center & Executive DSS
│   ├── dashboard.html        # Customer Portal ("حجوزاتي" / My Bookings)
│   ├── favicon.svg           # Root-level SVG favicon
│   ├── index.html            # Main Portal, Hero, Filters, Catalog, Reviews
│   ├── login.html            # Authentication (Sign In & Sign Up)
│   └── voucher.html          # Official Printable E-Voucher with QR Code
├── routes/
│   ├── admin.js              # Admin KPIs, charts, audit logs, and user list
│   ├── auth.js               # Registration and authentication endpoints
│   ├── bookings.js           # Reservation lifecycle, vouchers, 48h cancel
│   ├── hotels.js             # Hotels catalog and CRUD operations
│   ├── promo.js              # Promotional code validation and management
│   ├── reviews.js            # Verified reviews submission and retrieval
│   ├── rooms.js              # Room inventory management
│   └── tours.js              # Tour packages catalog and CRUD
├── utils/
│   └── audit.js              # Enterprise audit log recorder
├── .gitignore                # Git ignore rules for node_modules, logs, and DB
├── db.js                     # Root SQLite connector and auto-migrator
├── package.json              # Project metadata, scripts, and dependencies
├── server.js                 # Express server entry point & auto-initialization
└── test_system.js            # Automated 43-point enterprise verification suite
```

---

## 🗄️ Relational Schema (ERD)

```mermaid
erDiagram
    users ||--o{ bookings : "places (user_id)"
    users ||--o{ reviews : "writes (user_id)"
    hotels ||--|{ rooms : "contains (hotel_id)"
    hotels ||--o{ reviews : "receives (hotel_id)"
    rooms ||--o{ bookings : "reserved in (item_id, type='hotel')"
    tours ||--o{ bookings : "booked in (item_id, type='tour')"
    bookings ||--|| payments : "settled by (booking_id)"
    users ||--o{ audit_logs : "triggers (user_id)"

    users {
        int id PK
        string full_name
        string email UK
        string password_hash
        string phone
        string role "CHECK ('customer', 'admin')"
        datetime created_at
    }

    hotels {
        int id PK
        string name_en
        string name_ar
        string city_en
        string city_ar
        text description_en
        text description_ar
        float rating
        string image_url
    }

    rooms {
        int id PK
        int hotel_id FK
        string room_type_en
        string room_type_ar
        float price_per_night "In EGP"
        int capacity
        text amenities
        int is_available "1=available, 0=booked"
        string image_url
    }

    tours {
        int id PK
        string title_en
        string title_ar
        string destination_en
        string destination_ar
        int duration_days
        float price_per_person "In EGP"
        int available_seats
        string image_url
    }

    bookings {
        int id PK
        int user_id FK
        string booking_type "CHECK ('hotel', 'tour')"
        int item_id
        string check_in_date
        string check_out_date
        int guests_count
        float subtotal
        float discount_amount
        string promo_code
        float total_price
        string status "CHECK ('pending', 'confirmed', 'cancelled')"
        datetime created_at
    }

    payments {
        int id PK
        int booking_id FK
        float amount
        string payment_method "credit_card, digital_wallet, cash"
        string transaction_ref
        string payment_status "CHECK ('unpaid', 'paid', 'refunded')"
        datetime paid_at
    }

    promo_codes {
        int id PK
        string code UK
        int discount_percent
        int is_active "1=active, 0=inactive"
        datetime expires_at
    }

    reviews {
        int id PK
        int hotel_id FK
        int user_id FK
        int rating "CHECK (rating BETWEEN 1 AND 5)"
        text comment
        datetime created_at
    }

    audit_logs {
        int id PK
        int user_id FK
        string action_type
        text details
        string ip_address
        datetime created_at
    }
```

---

## ⚡ Quick Start & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) version **18.x** or higher.
- `npm` (bundled with Node.js).

### Installation Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/terhal-hotel-tourism-system.git
   cd terhal-hotel-tourism-system
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the application:**
   ```bash
   npm start
   ```
   > 💡 **Zero-Config Auto-Init:** On the very first run, if the database file does not exist, `server.js` will automatically create the SQLite tables from `database/schema.sql` and seed the full dataset from `database/seed.js`!

4. **Open in your browser:**
   - **Main Web Application:** [http://localhost:3000](http://localhost:3000)
   - **System Health Endpoint:** [http://localhost:3000/api/health](http://localhost:3000/api/health)

### ☁️ Cloud Deployment (Render / Railway)

TERHAL is pre-configured for 1-click cloud deployment on platforms like **Render** or **Railway**:
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Host & Port:** Automatically binds to `0.0.0.0` and reads `process.env.PORT || 3000`.
- **Database Auto-Init:** On container spin-up, `server.js` automatically creates SQLite tables and seeds the complete dataset with all Egyptian hotels, tours, promo codes, and demo accounts.
- **Node Engine:** Requires Node `>=18.0.0` (declared in `package.json`).

---

## 🔑 Demo Accounts & Seeded Credentials

| Account Role | Email Address | Password | Permissions & Scope |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@hotelvoyage.com` | `Admin@123456` | Full administrative control, KPI dashboard, BI charts, CRUD on all assets, promo codes, user management, and audit logs. |
| **Customer (Primary)** | `customer@gmail.com` | `Customer@123456` | Booking reservations, customer dashboard, review submissions, policy cancellations, E-Voucher downloads. |
| **Customer (Secondary)** | `sarah@outlook.com` | `Customer@123456` | Secondary customer profile for cross-user security and voucher privacy testing. |

> 💡 **Quick Login:** On `login.html`, click **"🔑 حساب المدير (Admin)"** or **"👤 حساب عميل (Customer)"** to automatically prefill demo credentials.

---

## 🧪 Automated Verification Suite

Run the comprehensive 43-point end-to-end verification test suite:

```bash
npm test
```

### Test Coverage Highlights:
- ✅ **API Health & Connectivity:** Health check ping and uptime monitoring.
- ✅ **Authentication & Security:** Registration, hashed password check, invalid credential rejection, JWT issuance.
- ✅ **Role-Based Access Control:** Customer access to admin APIs strictly returns `403 Forbidden`; admin access returns `200 OK`.
- ✅ **Catalog & Filters:** Multi-destination filtering (Cairo, Luxor, Sharm, Siwa, etc.).
- ✅ **Price Calculation:** Strict mathematical precision `(nights × price) + 10% tax - promo_discount`.
- ✅ **Inventory Locking:** Room availability switches to `0` upon booking.
- ✅ **48-Hour Cancellation Policy:** Valid reservations $\ge 48\text{h}$ are cancelled and refunded; reservations $< 48\text{h}$ are strictly rejected with policy error.
- ✅ **E-Voucher Privacy:** User A cannot view User B's voucher; Admin can audit any voucher.
- ✅ **Promo Engine:** `TERHAL15` / `EGYPT20` validation, invalid code rejection, admin toggle and delete.
- ✅ **Verified Reviews:** Review submission blocked unless user has a confirmed reservation at the hotel.
- ✅ **Executive DSS Analytics:** Destination revenue aggregation and booking splits.

---

## 📜 Available NPM Scripts

- `npm start`: Starts the Express web server on port `3000`.
- `npm run seed`: Clears and re-seeds the SQLite database with fresh Egyptian hotels, rooms, tours, reviews, and test accounts.
- `npm test`: Executes the 43-point automated testing suite on port `3050`.

---

## 📄 License
This project is developed as part of an **Enterprise Information Systems (EIS)** Capstone Project. Licensed under the [ISC License](LICENSE).
