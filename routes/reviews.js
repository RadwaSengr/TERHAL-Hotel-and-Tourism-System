/**
 * Verified Guest Reviews Routes (routes/reviews.js)
 * Implements business verification (confirmed booking required to review),
 * automatic hotel rating recalculation, and audit logging.
 */
const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');

const router = express.Router();

/**
 * GET /api/reviews
 * Fetch verified guest reviews for a hotel or tour
 */
router.get('/', (req, res) => {
  try {
    const { item_type, item_id } = req.query;

    if (!item_type || !item_id) {
      const topReviews = db.prepare(`
        SELECT r.*,
               u.full_name AS reviewer_name,
               CASE 
                 WHEN r.item_type = 'hotel' THEN (SELECT name_ar FROM hotels WHERE id = r.item_id)
                 ELSE (SELECT title_ar FROM tours WHERE id = r.item_id)
               END AS item_name_ar,
               CASE 
                 WHEN r.item_type = 'hotel' THEN (SELECT name_en FROM hotels WHERE id = r.item_id)
                 ELSE (SELECT title_en FROM tours WHERE id = r.item_id)
               END AS item_name_en
        FROM reviews r
        JOIN users u ON r.user_id = u.id
        WHERE r.rating >= 4
        ORDER BY r.created_at DESC
        LIMIT 6
      `).all();
      return res.json({ success: true, count: topReviews.length, data: topReviews });
    }

    const reviews = db.prepare(`
      SELECT r.*,
             u.full_name AS reviewer_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.item_type = ? AND r.item_id = ?
      ORDER BY r.created_at DESC
    `).all(item_type, parseInt(item_id));

    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    console.error('Fetch reviews error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve reviews.' });
  }
});

/**
 * GET /api/reviews/check-eligibility
 * Check if the authenticated customer is verified to review this item
 */
router.get('/check-eligibility', authenticateToken, (req, res) => {
  try {
    const { item_type, item_id } = req.query;
    const userId = req.user.id;

    if (!item_type || !item_id) {
      return res.status(400).json({ success: false, message: 'Item type and ID are required.' });
    }

    let bookingCount = 0;

    if (item_type === 'hotel') {
      // Check if user has confirmed booking for any room belonging to this hotel
      const row = db.prepare(`
        SELECT COUNT(b.id) AS count
        FROM bookings b
        JOIN rooms r ON b.item_id = r.id
        WHERE b.user_id = ? AND b.booking_type = 'hotel' AND r.hotel_id = ? AND b.status = 'confirmed'
      `).get(userId, parseInt(item_id));
      bookingCount = row ? row.count : 0;
    } else {
      // Tour check
      const row = db.prepare(`
        SELECT COUNT(b.id) AS count
        FROM bookings b
        WHERE b.user_id = ? AND b.booking_type = 'tour' AND b.item_id = ? AND b.status = 'confirmed'
      `).get(userId, parseInt(item_id));
      bookingCount = row ? row.count : 0;
    }

    res.json({
      success: true,
      eligible: bookingCount > 0,
      confirmed_bookings_count: bookingCount,
      data: {
        is_eligible: bookingCount > 0,
        confirmed_bookings_count: bookingCount
      }
    });
  } catch (error) {
    console.error('Check review eligibility error:', error);
    res.status(500).json({ success: false, message: 'Eligibility verification check failed.' });
  }
});

/**
 * POST /api/reviews
 * Submit a verified guest review
 */
router.post('/', authenticateToken, (req, res) => {
  try {
    const { item_type, item_id, rating, comment } = req.body;
    const userId = req.user.id;

    if (!item_type || !item_id || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Item type, item ID, rating (1-5), and comment are required.'
      });
    }

    const ratingNum = parseInt(rating);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5.' });
    }

    // Strict Business Rule: Customer MUST have a confirmed booking for this item
    let hasBooking = false;
    if (item_type === 'hotel') {
      const row = db.prepare(`
        SELECT COUNT(b.id) AS count
        FROM bookings b
        JOIN rooms r ON b.item_id = r.id
        WHERE b.user_id = ? AND b.booking_type = 'hotel' AND r.hotel_id = ? AND b.status = 'confirmed'
      `).get(userId, parseInt(item_id));
      hasBooking = row && row.count > 0;
    } else if (item_type === 'tour') {
      const row = db.prepare(`
        SELECT COUNT(b.id) AS count
        FROM bookings b
        WHERE b.user_id = ? AND b.booking_type = 'tour' AND b.item_id = ? AND b.status = 'confirmed'
      `).get(userId, parseInt(item_id));
      hasBooking = row && row.count > 0;
    }

    if (!hasBooking && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        verification_failed: true,
        message: 'Review verification policy: You can only submit a review if you have a confirmed booking for this stay or tour.'
      });
    }

    // Insert review inside transaction and recalculate rating
    const submitReviewTx = db.transaction(() => {
      const insertStmt = db.prepare(`
        INSERT INTO reviews (user_id, item_type, item_id, rating, comment)
        VALUES (?, ?, ?, ?, ?)
      `);
      const reviewResult = insertStmt.run(userId, item_type, parseInt(item_id), ratingNum, comment.trim());

      // If hotel, recalculate average rating
      let newAvgRating = null;
      if (item_type === 'hotel') {
        const stats = db.prepare(`
          SELECT AVG(rating) as avg_rating FROM reviews WHERE item_type = 'hotel' AND item_id = ?
        `).get(parseInt(item_id));

        if (stats && stats.avg_rating) {
          newAvgRating = Math.round(stats.avg_rating * 10) / 10;
          db.prepare('UPDATE hotels SET rating = ? WHERE id = ?').run(newAvgRating, parseInt(item_id));
        }
      }

      return { reviewId: reviewResult.lastInsertRowid, newAvgRating };
    });

    const result = submitReviewTx();

    logAudit(
      userId,
      req.user.full_name,
      'REVIEW_SUBMITTED',
      item_type,
      `Submitted ${ratingNum}-star verified review for ${item_type} #${item_id}${result.newAvgRating ? ` (New Avg: ${result.newAvgRating})` : ''}`
    );

    res.status(201).json({
      success: true,
      message: 'Verified guest review submitted successfully.',
      data: {
        review_id: result.reviewId,
        new_rating: result.newAvgRating,
        new_average_rating: result.newAvgRating
      }
    });
  } catch (error) {
    console.error('Submit review error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit review.' });
  }
});

module.exports = router;
