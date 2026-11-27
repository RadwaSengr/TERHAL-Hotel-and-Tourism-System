-- ====================================================================
-- TERHAL | ترحال Hotel & Tourism Management System Schema
-- Relational SQLite Database Definition with Enterprise Extensions (TPS, MIS, DSS)
-- ====================================================================

PRAGMA foreign_keys = ON;

-- 1. Users Table (Customers and Admins)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    phone TEXT,
    role TEXT CHECK(role IN ('customer', 'admin')) NOT NULL DEFAULT 'customer',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Hotels Table
CREATE TABLE IF NOT EXISTS hotels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_en TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    city_en TEXT NOT NULL,
    city_ar TEXT NOT NULL,
    description_en TEXT,
    description_ar TEXT,
    rating REAL DEFAULT 5.0,
    image_url TEXT
);

-- 3. Rooms Table
CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hotel_id INTEGER NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
    room_type_en TEXT NOT NULL,
    room_type_ar TEXT NOT NULL,
    price_per_night REAL NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 2,
    amenities TEXT,
    is_available INTEGER NOT NULL DEFAULT 1,
    image_url TEXT
);

-- 4. Tours Table
CREATE TABLE IF NOT EXISTS tours (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title_en TEXT NOT NULL,
    title_ar TEXT NOT NULL,
    destination_en TEXT NOT NULL,
    destination_ar TEXT NOT NULL,
    duration_days INTEGER NOT NULL DEFAULT 1,
    price_per_person REAL NOT NULL,
    available_seats INTEGER NOT NULL DEFAULT 10,
    image_url TEXT
);

-- 5. Bookings Table (supports promo codes & discounts)
CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    booking_type TEXT CHECK(booking_type IN ('hotel', 'tour')) NOT NULL,
    item_id INTEGER NOT NULL,
    check_in_date TEXT NOT NULL,
    check_out_date TEXT,
    guests_count INTEGER NOT NULL DEFAULT 1,
    subtotal REAL DEFAULT 0,
    discount_amount REAL DEFAULT 0,
    promo_code TEXT,
    total_price REAL NOT NULL,
    status TEXT CHECK(status IN ('pending', 'confirmed', 'cancelled')) NOT NULL DEFAULT 'confirmed',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 6. Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    amount REAL NOT NULL,
    payment_method TEXT NOT NULL,
    transaction_ref TEXT NOT NULL,
    payment_status TEXT CHECK(payment_status IN ('unpaid', 'paid', 'refunded', 'pending')) NOT NULL DEFAULT 'paid',
    paid_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 7. Promo Codes Table
CREATE TABLE IF NOT EXISTS promo_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL COLLATE NOCASE,
    discount_percent REAL NOT NULL CHECK(discount_percent > 0 AND discount_percent <= 100),
    expiry_date TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 8. Reviews Table (Verified Guest Reviews)
CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_type TEXT CHECK(item_type IN ('hotel', 'tour')) NOT NULL,
    item_id INTEGER NOT NULL,
    rating INTEGER CHECK(rating BETWEEN 1 AND 5) NOT NULL,
    comment TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 9. Enterprise Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    actor_name TEXT NOT NULL,
    action_type TEXT NOT NULL,
    entity_name TEXT NOT NULL,
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Performance & Query Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_rooms_hotel ON rooms(hotel_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_item ON bookings(booking_type, item_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_promo_code ON promo_codes(code);
CREATE INDEX IF NOT EXISTS idx_reviews_item ON reviews(item_type, item_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
