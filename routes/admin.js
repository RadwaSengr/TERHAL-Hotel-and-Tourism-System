/**
 * Admin Routes (routes/admin.js)
 * Enterprise KPI Metrics, BI Analytics (DSS), Audit Trails, Bookings & Payments Management.
 */
const express = require('express');
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');

const router = express.Router();

router.use(authenticateToken, requireAdmin);

/**
 * GET /api/admin/stats
 * Real-time enterprise KPI metrics for Admin Dashboard
 */
router.get('/stats', (req, res) => {
  try {
    const revenueRow = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS total_revenue
      FROM payments
      WHERE payment_status = 'paid'
    `).get();

    const activeBookingsRow = db.prepare(`
      SELECT COUNT(*) AS active_bookings
      FROM bookings
      WHERE status = 'confirmed'
    `).get();

    const customersRow = db.prepare(`
      SELECT COUNT(*) AS total_customers
      FROM users
      WHERE role = 'customer'
    `).get();

    const availableRoomsRow = db.prepare(`
      SELECT COUNT(*) AS available_rooms,
             (SELECT COUNT(*) FROM rooms) AS total_rooms
      FROM rooms
      WHERE is_available = 1
    `).get();

    const totalHotelsRow = db.prepare('SELECT COUNT(*) AS total_hotels FROM hotels').get();
    const totalToursRow = db.prepare('SELECT COUNT(*) AS total_tours FROM tours').get();

    res.json({
      success: true,
      data: {
        total_revenue: revenueRow.total_revenue,
        active_bookings: activeBookingsRow.active_bookings,
        total_customers: customersRow.total_customers,
        available_rooms: availableRoomsRow.available_rooms,
        total_rooms: availableRoomsRow.total_rooms,
        total_hotels: totalHotelsRow.total_hotels,
        total_tours: totalToursRow.total_tours
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve administrative KPIs.' });
  }
});

/**
 * GET /api/admin/bi-analytics
 * Decision Support System (DSS) analytics:
 * 1. Revenue by Egyptian Destination
 * 2. Bookings Split (Hotels vs Tours) & Occupancy / Cancellation ratios
 */
router.get('/bi-analytics', (req, res) => {
  try {
    // 1. Revenue by Egyptian Destination (Hotels + Tours combined)
    const destinationRevenue = db.prepare(`
      SELECT destination, SUM(revenue) as total_revenue
      FROM (
        -- Hotel bookings revenue mapped to hotel city
        SELECT h.city_en AS destination, COALESCE(SUM(p.amount), 0) AS revenue
        FROM bookings b
        JOIN rooms r ON b.item_id = r.id
        JOIN hotels h ON r.hotel_id = h.id
        JOIN payments p ON b.id = p.booking_id
        WHERE b.booking_type = 'hotel' AND p.payment_status = 'paid'
        GROUP BY h.city_en

        UNION ALL

        -- Tour bookings revenue mapped to tour destination
        SELECT t.destination_en AS destination, COALESCE(SUM(p.amount), 0) AS revenue
        FROM bookings b
        JOIN tours t ON b.item_id = t.id
        JOIN payments p ON b.id = p.booking_id
        WHERE b.booking_type = 'tour' AND p.payment_status = 'paid'
        GROUP BY t.destination_en
      )
      GROUP BY destination
      ORDER BY total_revenue DESC
    `).all();

    // Fill in default Egyptian destinations if 0 revenue so chart always has full view
    const allEgyptDestinations = ['Cairo', 'Sharm El Sheikh', 'Hurghada', 'Luxor', 'Aswan', 'Alexandria', 'Siwa'];
    const revenueMap = {};
    allEgyptDestinations.forEach(d => { revenueMap[d] = 0; });
    destinationRevenue.forEach(r => {
      // Clean destination name match
      for (const d of allEgyptDestinations) {
        if (r.destination.toLowerCase().includes(d.toLowerCase())) {
          revenueMap[d] += r.total_revenue;
        }
      }
    });

    const destinationLabels = allEgyptDestinations;
    const destinationData = allEgyptDestinations.map(d => revenueMap[d]);

    // 2. Bookings Split & Cancellation Overview
    const typeSplit = db.prepare(`
      SELECT
        SUM(CASE WHEN booking_type = 'hotel' THEN 1 ELSE 0 END) AS hotel_bookings,
        SUM(CASE WHEN booking_type = 'tour' THEN 1 ELSE 0 END) AS tour_bookings,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed_count,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count,
        COUNT(*) AS total_bookings
      FROM bookings
    `).get();

    res.json({
      success: true,
      data: {
        destinations: {
          labels: destinationLabels,
          revenue: destinationData
        },
        split: {
          hotel_bookings: typeSplit.hotel_bookings || 0,
          tour_bookings: typeSplit.tour_bookings || 0,
          confirmed_count: typeSplit.confirmed_count || 0,
          cancelled_count: typeSplit.cancelled_count || 0,
          total: typeSplit.total_bookings || 0
        }
      }
    });
  } catch (error) {
    console.error('BI Analytics error:', error);
    res.status(500).json({ success: false, message: 'Failed to compute BI analytics.' });
  }
});

/**
 * GET /api/admin/audit-logs
 * Enterprise Audit Trail records
 */
router.get('/audit-logs', (req, res) => {
  try {
    const logs = db.prepare(`
      SELECT * FROM audit_logs
      ORDER BY created_at DESC
      LIMIT 100
    `).all();

    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    console.error('Fetch audit logs error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve audit logs.' });
  }
});

/**
 * GET /api/admin/bookings
 * Retrieve all customer bookings
 */
router.get('/bookings', (req, res) => {
  try {
    const bookings = db.prepare(`
      SELECT b.*,
             u.full_name AS customer_name,
             u.email AS customer_email,
             u.phone AS customer_phone,
             p.id AS payment_id,
             p.amount AS payment_amount,
             p.payment_method,
             p.transaction_ref,
             p.payment_status,
             -- Hotel
             r.room_type_en,
             r.room_type_ar,
             h.name_en AS hotel_name_en,
             h.name_ar AS hotel_name_ar,
             -- Tour
             t.title_en AS tour_title_en,
             t.title_ar AS tour_title_ar
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      LEFT JOIN payments p ON b.id = p.booking_id
      LEFT JOIN rooms r ON (b.booking_type = 'hotel' AND b.item_id = r.id)
      LEFT JOIN hotels h ON r.hotel_id = h.id
      LEFT JOIN tours t ON (b.booking_type = 'tour' AND b.item_id = t.id)
      ORDER BY b.created_at DESC
    `).all();

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve bookings.' });
  }
});

/**
 * PUT /api/admin/bookings/:id/status
 * Update booking status and log audit
 */
router.put('/bookings/:id/status', (req, res) => {
  try {
    const bookingId = req.params.id;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid booking status.' });
    }

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const oldStatus = booking.status;

    const updateTx = db.transaction(() => {
      if (status === 'cancelled' && booking.status !== 'cancelled') {
        if (booking.booking_type === 'hotel') {
          db.prepare('UPDATE rooms SET is_available = 1 WHERE id = ?').run(booking.item_id);
        } else if (booking.booking_type === 'tour') {
          db.prepare('UPDATE tours SET available_seats = available_seats + ? WHERE id = ?').run(
            booking.guests_count,
            booking.item_id
          );
        }
        db.prepare("UPDATE payments SET payment_status = 'refunded' WHERE booking_id = ?").run(bookingId);
      }

      if (status === 'confirmed' && booking.status === 'cancelled') {
        if (booking.booking_type === 'hotel') {
          db.prepare('UPDATE rooms SET is_available = 0 WHERE id = ?').run(booking.item_id);
        } else if (booking.booking_type === 'tour') {
          db.prepare('UPDATE tours SET available_seats = available_seats - ? WHERE id = ?').run(
            booking.guests_count,
            booking.item_id
          );
        }
        db.prepare("UPDATE payments SET payment_status = 'paid' WHERE booking_id = ?").run(bookingId);
      }

      db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, bookingId);
    });

    updateTx();

    logAudit(
      req.user.id,
      req.user.full_name,
      'BOOKING_STATUS_UPDATED',
      'bookings',
      `Booking #${bookingId} status changed from ${oldStatus} to ${status}`
    );

    res.json({ success: true, message: `Booking status updated to ${status}.` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update booking status.' });
  }
});

/**
 * GET /api/admin/payments
 * Retrieve all payment transactions
 */
router.get('/payments', (req, res) => {
  try {
    const payments = db.prepare(`
      SELECT p.*,
             b.booking_type,
             b.item_id,
             b.check_in_date,
             b.status AS booking_status,
             u.id AS customer_id,
             u.full_name AS customer_name,
             u.email AS customer_email
      FROM payments p
      JOIN bookings b ON p.booking_id = b.id
      JOIN users u ON b.user_id = u.id
      ORDER BY p.paid_at DESC
    `).all();

    res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve payments.' });
  }
});

/**
 * PUT /api/admin/payments/:id/status
 * Update payment status & log audit
 */
router.put('/payments/:id/status', (req, res) => {
  try {
    const paymentId = req.params.id;
    const { payment_status } = req.body;

    if (!['unpaid', 'paid', 'refunded'].includes(payment_status)) {
      return res.status(400).json({ success: false, message: 'Invalid payment status.' });
    }

    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(paymentId);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    const oldStatus = payment.payment_status;
    db.prepare('UPDATE payments SET payment_status = ? WHERE id = ?').run(payment_status, paymentId);

    logAudit(
      req.user.id,
      req.user.full_name,
      'PAYMENT_STATUS_UPDATED',
      'payments',
      `Payment #${paymentId} (${payment.transaction_ref}) updated from ${oldStatus} to ${payment_status}`
    );

    res.json({ success: true, message: `Payment status updated to ${payment_status}.` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update payment status.' });
  }
});

/**
 * GET /api/admin/users
 * List all users with statistics
 */
router.get('/users', (req, res) => {
  try {
    const users = db.prepare(`
      SELECT u.id, u.full_name, u.email, u.phone, u.role, u.created_at,
             COUNT(b.id) AS total_bookings,
             COALESCE(SUM(CASE WHEN p.payment_status = 'paid' THEN p.amount ELSE 0 END), 0) AS total_spent
      FROM users u
      LEFT JOIN bookings b ON u.id = b.user_id
      LEFT JOIN payments p ON b.id = p.booking_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `).all();

    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve users.' });
  }
});

module.exports = router;
