/**
 * Bookings Routes (routes/bookings.js)
 * Booking creation, live price calculation with promo discounts,
 * policy-based 48h cancellation, and E-Voucher data retrieval.
 */
const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');

const router = express.Router();

/**
 * POST /api/bookings/calculate-price
 * Calculates exact subtotal, promo code discount, tax, and final amount due
 */
router.post('/calculate-price', (req, res) => {
  try {
    const { booking_type, item_id, check_in_date, check_out_date, guests_count, promo_code } = req.body;
    const guests = Math.max(1, parseInt(guests_count) || 1);

    let unit_price = 0;
    let nights = 1;
    let subtotal = 0;

    if (booking_type === 'hotel') {
      const room = db.prepare('SELECT r.*, h.name_en, h.name_ar FROM rooms r JOIN hotels h ON r.hotel_id = h.id WHERE r.id = ?').get(item_id);
      if (!room) {
        return res.status(404).json({ success: false, message: 'Room not found.' });
      }

      const checkIn = new Date(check_in_date);
      const checkOut = new Date(check_out_date);
      nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      if (isNaN(nights) || nights < 1) nights = 1;

      unit_price = room.price_per_night;
      subtotal = nights * unit_price;
    } else if (booking_type === 'tour') {
      const tour = db.prepare('SELECT * FROM tours WHERE id = ?').get(item_id);
      if (!tour) {
        return res.status(404).json({ success: false, message: 'Tour not found.' });
      }

      unit_price = tour.price_per_person;
      subtotal = guests * unit_price;
    } else {
      return res.status(400).json({ success: false, message: 'Invalid booking type.' });
    }

    // Check Promo Code if provided
    let discount_percent = 0;
    let discount_amount = 0;
    let appliedPromo = null;

    if (promo_code && typeof promo_code === 'string' && promo_code.trim() !== '') {
      const promo = db.prepare(`
        SELECT * FROM promo_codes
        WHERE LOWER(code) = LOWER(?) AND is_active = 1
      `).get(promo_code.trim());

      const today = new Date().toISOString().split('T')[0];
      if (promo && (!promo.expiry_date || promo.expiry_date >= today)) {
        discount_percent = promo.discount_percent;
        discount_amount = Math.round(subtotal * (discount_percent / 100) * 100) / 100;
        appliedPromo = promo.code;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discount_amount);
    const tax = Math.round(discountedSubtotal * 0.10 * 100) / 100;
    const total_price = Math.round((discountedSubtotal + tax) * 100) / 100;

    res.json({
      success: true,
      data: {
        booking_type,
        item_id: parseInt(item_id),
        unit_price,
        nights,
        guests_count: guests,
        subtotal,
        discount_percent,
        discount_amount,
        promo_code: appliedPromo,
        tax,
        total_price
      }
    });
  } catch (error) {
    console.error('Calculate price error:', error);
    res.status(500).json({ success: false, message: 'Price calculation failed.' });
  }
});

/**
 * POST /api/bookings
 * Create booking with optional promo discount & automatic audit logging
 */
router.post('/', authenticateToken, (req, res) => {
  try {
    const { booking_type, item_id, check_in_date, check_out_date, guests_count, payment_method, promo_code } = req.body;
    const userId = req.user.id;
    const guests = Math.max(1, parseInt(guests_count) || 1);
    const method = payment_method || 'credit_card';

    if (!booking_type || !item_id || !check_in_date) {
      return res.status(400).json({
        success: false,
        message: 'Booking type, item ID, and check-in date are required.'
      });
    }

    const createBookingTx = db.transaction(() => {
      let subtotal = 0;
      let finalCheckOut = check_out_date || null;
      let itemName = '';

      if (booking_type === 'hotel') {
        const room = db.prepare(`
          SELECT r.*, h.name_en, h.name_ar
          FROM rooms r
          JOIN hotels h ON r.hotel_id = h.id
          WHERE r.id = ?
        `).get(item_id);

        if (!room) throw new Error('Selected room does not exist.');
        if (room.is_available !== 1) throw new Error('This room is currently booked or unavailable.');
        if (guests > room.capacity) throw new Error(`Room capacity exceeded (Max ${room.capacity} guests).`);

        const checkIn = new Date(check_in_date);
        const checkOut = new Date(check_out_date || check_in_date);
        let nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        if (isNaN(nights) || nights < 1) nights = 1;

        subtotal = nights * room.price_per_night;
        itemName = `${room.name_en} - ${room.room_type_en}`;

        // Deduct room availability
        db.prepare('UPDATE rooms SET is_available = 0 WHERE id = ?').run(item_id);
      } else if (booking_type === 'tour') {
        const tour = db.prepare('SELECT * FROM tours WHERE id = ?').get(item_id);
        if (!tour) throw new Error('Selected tour does not exist.');
        if (tour.available_seats < guests) throw new Error(`Insufficient seats remaining (${tour.available_seats} left).`);

        subtotal = guests * tour.price_per_person;
        itemName = tour.title_en;

        if (check_out_date) {
          finalCheckOut = check_out_date;
        } else if (tour.duration_days > 1) {
          const inDate = new Date(check_in_date);
          const outDate = new Date(inDate.getTime() + (tour.duration_days - 1) * 24 * 60 * 60 * 1000);
          finalCheckOut = outDate.toISOString().split('T')[0];
        } else {
          finalCheckOut = check_in_date;
        }

        // Deduct tour seats
        db.prepare('UPDATE tours SET available_seats = available_seats - ? WHERE id = ?').run(guests, item_id);
      } else {
        throw new Error('Invalid booking type.');
      }

      // Check Promo Code
      let discount_percent = 0;
      let discount_amount = 0;
      let appliedPromo = null;

      if (promo_code && typeof promo_code === 'string' && promo_code.trim() !== '') {
        const promo = db.prepare(`
          SELECT * FROM promo_codes
          WHERE LOWER(code) = LOWER(?) AND is_active = 1
        `).get(promo_code.trim());

        const today = new Date().toISOString().split('T')[0];
        if (promo && (!promo.expiry_date || promo.expiry_date >= today)) {
          discount_percent = promo.discount_percent;
          discount_amount = Math.round(subtotal * (discount_percent / 100) * 100) / 100;
          appliedPromo = promo.code;
        }
      }

      const discountedSubtotal = Math.max(0, subtotal - discount_amount);
      const tax = Math.round(discountedSubtotal * 0.10 * 100) / 100;
      const total_price = Math.round((discountedSubtotal + tax) * 100) / 100;

      // Insert booking record
      const insertBookingStmt = db.prepare(`
        INSERT INTO bookings (user_id, booking_type, item_id, check_in_date, check_out_date, guests_count, subtotal, discount_amount, promo_code, total_price, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')
      `);

      const bookingResult = insertBookingStmt.run(
        userId,
        booking_type,
        item_id,
        check_in_date,
        finalCheckOut,
        guests,
        subtotal,
        discount_amount,
        appliedPromo,
        total_price
      );

      const bookingId = bookingResult.lastInsertRowid;

      // Insert payment record with clean reference
      const txnRef = `TXN-TRH-2026-${String(bookingId).padStart(3, '0')}`;
      const paymentStatus = (method === 'cash') ? 'unpaid' : 'paid';
      const paidAt = (method === 'cash') ? null : new Date().toISOString();

      const insertPaymentStmt = db.prepare(`
        INSERT INTO payments (booking_id, amount, payment_method, transaction_ref, payment_status, paid_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      insertPaymentStmt.run(bookingId, total_price, method, txnRef, paymentStatus, paidAt);

      return { bookingId, txnRef, total_price, itemName, appliedPromo, discount_amount, paymentStatus };
    });

    const result = createBookingTx();

    logAudit(
      userId,
      req.user.full_name,
      'BOOKING_CREATED',
      'bookings',
      `Booking #${result.bookingId} (${result.itemName}) created. Total: $${result.total_price}${result.appliedPromo ? ` (Promo ${result.appliedPromo} -$${result.discount_amount})` : ''}`
    );

    res.status(201).json({
      success: true,
      message: 'Booking confirmed and payment processed successfully.',
      data: {
        booking_id: result.bookingId,
        transaction_ref: result.txnRef,
        total_price: result.total_price
      }
    });
  } catch (error) {
    console.error('Create booking error:', error.message);
    res.status(400).json({ success: false, message: error.message || 'Failed to complete reservation.' });
  }
});

/**
 * GET /api/bookings/my
 * Customer reservations history
 */
router.get('/my', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;

    const bookings = db.prepare(`
      SELECT b.*,
             p.id AS payment_id,
             p.amount AS payment_amount,
             p.payment_method,
             p.transaction_ref,
             p.payment_status,
             p.paid_at,
             -- Hotel / Room details
             r.room_type_en,
             r.room_type_ar,
             r.price_per_night,
             r.image_url AS room_image,
             h.name_en AS hotel_name_en,
             h.name_ar AS hotel_name_ar,
             h.city_en AS hotel_city_en,
             h.city_ar AS hotel_city_ar,
             -- Tour details
             t.title_en AS tour_title_en,
             t.title_ar AS tour_title_ar,
             t.destination_en AS tour_destination_en,
             t.destination_ar AS tour_destination_ar,
             t.duration_days AS tour_duration_days,
             t.image_url AS tour_image
      FROM bookings b
      LEFT JOIN payments p ON b.id = p.booking_id
      LEFT JOIN rooms r ON (b.booking_type = 'hotel' AND b.item_id = r.id)
      LEFT JOIN hotels h ON r.hotel_id = h.id
      LEFT JOIN tours t ON (b.booking_type = 'tour' AND b.item_id = t.id)
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `).all(userId);

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    console.error('Fetch customer bookings error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve bookings.' });
  }
});

const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'hotel_tourism_enterprise_jwt_super_secret_key_2026';

/**
 * Optional JWT authentication for e-voucher viewing and public ticket verification
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    req.user = null;
    return next();
  }
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      req.user = null;
      return next();
    }
    const user = db.prepare('SELECT id, full_name, email, phone, role FROM users WHERE id = ?').get(decoded.id);
    req.user = user || null;
    next();
  });
}

/**
 * GET /api/bookings/:id & GET /api/bookings/:id/voucher
 * Complete reservation details and verified e-voucher for printing
 */
const getBookingDetails = (req, res) => {
  try {
    const bookingId = parseInt(req.params.id);
    if (isNaN(bookingId)) {
      return res.status(400).json({ success: false, message: 'Invalid reservation ID.' });
    }

    const userId = req.user ? req.user.id : null;
    const isAdmin = req.user ? req.user.role === 'admin' : false;

    const voucher = db.prepare(`
      SELECT b.*,
             u.full_name AS customer_name,
             u.email AS customer_email,
             u.phone AS customer_phone,
             p.id AS payment_id,
             p.amount AS paid_amount,
             p.payment_method,
             p.transaction_ref,
             p.payment_status,
             p.paid_at,
             -- Hotel / Room details
             r.room_type_en,
             r.room_type_ar,
             r.price_per_night,
             r.image_url AS room_image,
             h.id AS hotel_id,
             h.name_en AS hotel_name_en,
             h.name_ar AS hotel_name_ar,
             h.city_en AS hotel_city_en,
             h.city_ar AS hotel_city_ar,
             -- Tour details
             t.title_en AS tour_title_en,
             t.title_ar AS tour_title_ar,
             t.destination_en AS tour_destination_en,
             t.destination_ar AS tour_destination_ar,
             t.duration_days AS tour_duration_days,
             t.image_url AS tour_image
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      LEFT JOIN payments p ON p.id = (
        SELECT id FROM payments WHERE booking_id = b.id ORDER BY id DESC LIMIT 1
      )
      LEFT JOIN rooms r ON (b.booking_type = 'hotel' AND b.item_id = r.id)
      LEFT JOIN hotels h ON (
        (b.booking_type = 'hotel' AND r.hotel_id = h.id)
        OR (b.booking_type = 'hotel' AND b.item_id = h.id)
      )
      LEFT JOIN tours t ON (b.booking_type = 'tour' AND b.item_id = t.id)
      WHERE b.id = ?
    `).get(bookingId);

    if (!voucher) {
      return res.status(404).json({ success: false, message: `Reservation #${bookingId} not found.` });
    }

    if (req.user && !isAdmin && voucher.user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Access forbidden: You cannot view another customer’s reservation voucher.' });
    }

    // Customer info aliases
    voucher.full_name = voucher.customer_name || 'Guest User';
    voucher.email = voucher.customer_email || 'guest@example.com';
    voucher.phone = voucher.customer_phone || '+20 10 0000 0000';

    // Normalizations for all payment methods & statuses
    voucher.voucher_reference = `TRH-2026-${String(voucher.id).padStart(3, '0')}`;
    voucher.transaction_ref = voucher.transaction_ref || `TXN-TRH-2026-${String(voucher.id).padStart(3, '0')}`;
    voucher.payment_method = voucher.payment_method || 'cash';
    voucher.payment_status = voucher.payment_status || (voucher.payment_method === 'cash' ? 'pending' : (voucher.status === 'confirmed' ? 'paid' : 'pending'));
    voucher.paid_amount = (voucher.paid_amount !== null && voucher.paid_amount !== undefined) ? voucher.paid_amount : voucher.total_price;
    voucher.subtotal = voucher.subtotal || voucher.total_price;
    voucher.discount_amount = voucher.discount_amount || 0;

    // Item info aliases (title_en, title_ar, city_en, city_ar)
    if (voucher.booking_type === 'hotel') {
      voucher.room_type_en = voucher.room_type_en || 'Luxury Suite';
      voucher.room_type_ar = voucher.room_type_ar || 'جناح إقامة فاخر';
      voucher.hotel_name_en = voucher.hotel_name_en || 'TERHAL Luxury Resort';
      voucher.hotel_name_ar = voucher.hotel_name_ar || 'منتجع ترحال الفاخر';
      voucher.hotel_city_en = voucher.hotel_city_en || 'Egypt';
      voucher.hotel_city_ar = voucher.hotel_city_ar || 'مصر';

      voucher.title_en = `${voucher.room_type_en} - ${voucher.hotel_name_en}`;
      voucher.title_ar = `${voucher.room_type_ar} - ${voucher.hotel_name_ar}`;
      voucher.city_en = voucher.hotel_city_en;
      voucher.city_ar = voucher.hotel_city_ar;
    } else {
      voucher.tour_title_en = voucher.tour_title_en || 'Guided Expedition';
      voucher.tour_title_ar = voucher.tour_title_ar || 'رحلة استكشافية';
      voucher.tour_destination_en = voucher.tour_destination_en || 'Egypt';
      voucher.tour_destination_ar = voucher.tour_destination_ar || 'مصر';

      voucher.title_en = voucher.tour_title_en;
      voucher.title_ar = voucher.tour_title_ar;
      voucher.city_en = voucher.tour_destination_en;
      voucher.city_ar = voucher.tour_destination_ar;
    }

    res.json({ success: true, data: voucher });
  } catch (error) {
    console.error('Fetch booking/voucher error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve reservation details.' });
  }
};

router.get('/:id/voucher', optionalAuth, getBookingDetails);
router.get('/:id', optionalAuth, getBookingDetails);

/**
 * POST /api/bookings/:id/cancel
 * Policy-based 48h cancellation with automatic inventory restore, refund, and audit logging
 */
router.post('/:id/cancel', authenticateToken, (req, res) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (!isAdmin && booking.user_id !== userId) {
      return res.status(403).json({ success: false, message: 'Forbidden: You cannot cancel another user’s reservation.' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'This booking is already cancelled and refunded.' });
    }

    // 48-Hour Free Cancellation Policy Check
    const checkInDateTime = new Date(booking.check_in_date + 'T00:00:00');
    const now = new Date();
    const hoursDifference = (checkInDateTime - now) / (1000 * 60 * 60);

    if (hoursDifference < 48 && !isAdmin) {
      return res.status(400).json({
        success: false,
        policy_violation: true,
        hours_remaining: Math.max(0, Math.round(hoursDifference * 10) / 10),
        message: 'Cancellation policy violation: Bookings can only be cancelled at least 48 hours prior to check-in.'
      });
    }

    const cancelTx = db.transaction(() => {
      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
      db.prepare("UPDATE payments SET payment_status = 'refunded' WHERE booking_id = ?").run(bookingId);

      if (booking.booking_type === 'hotel') {
        db.prepare('UPDATE rooms SET is_available = 1 WHERE id = ?').run(booking.item_id);
      } else if (booking.booking_type === 'tour') {
        db.prepare('UPDATE tours SET available_seats = available_seats + ? WHERE id = ?').run(
          booking.guests_count,
          booking.item_id
        );
      }
    });

    cancelTx();

    logAudit(
      userId,
      req.user.full_name,
      'BOOKING_CANCELLED',
      'bookings',
      `Booking #${bookingId} cancelled and refunded ($${booking.total_price}). Inventory released.${isAdmin ? ' (Admin Override)' : ''}`
    );

    res.json({
      success: true,
      message: 'Booking cancelled successfully. Payment refunded and inventory released.',
      data: { booking_id: bookingId, status: 'cancelled', payment_status: 'refunded' }
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ success: false, message: 'Failed to process cancellation.' });
  }
});

module.exports = router;
