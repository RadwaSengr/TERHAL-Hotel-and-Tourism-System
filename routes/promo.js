/**
 * Promo Codes Routes (routes/promo.js)
 * Manages promotional discount validation for customers and CRUD for admins.
 */
const express = require('express');
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');

const router = express.Router();

/**
 * POST /api/promo-codes/validate
 * Public validation for checkout calculator
 */
router.post('/validate', (req, res) => {
  try {
    const { code } = req.body;
    if (!code || typeof code !== 'string') {
      return res.status(400).json({ success: false, message: 'Promo code is required.' });
    }

    const promo = db.prepare(`
      SELECT * FROM promo_codes
      WHERE LOWER(code) = LOWER(?)
    `).get(code.trim());

    if (!promo) {
      return res.status(404).json({ success: false, message: 'Invalid promo code.' });
    }

    if (promo.is_active !== 1) {
      return res.status(400).json({ success: false, message: 'This promo code is currently disabled.' });
    }

    const now = new Date().toISOString().split('T')[0];
    if (promo.expiry_date && promo.expiry_date < now) {
      return res.status(400).json({ success: false, message: 'This promo code has expired.' });
    }

    res.json({
      success: true,
      data: {
        code: promo.code,
        discount_percent: promo.discount_percent,
        expiry_date: promo.expiry_date
      }
    });
  } catch (error) {
    console.error('Validate promo error:', error);
    res.status(500).json({ success: false, message: 'Failed to validate promo code.' });
  }
});

/**
 * GET /api/promo-codes
 * Admin only: Retrieve all promo codes
 */
router.get('/', authenticateToken, requireAdmin, (req, res) => {
  try {
    const codes = db.prepare(`
      SELECT p.*,
             COUNT(b.id) AS usage_count,
             COALESCE(SUM(b.discount_amount), 0) AS total_savings_granted
      FROM promo_codes p
      LEFT JOIN bookings b ON LOWER(p.code) = LOWER(b.promo_code)
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `).all();

    res.json({ success: true, count: codes.length, data: codes });
  } catch (error) {
    console.error('Fetch promo codes error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve promo codes.' });
  }
});

/**
 * POST /api/promo-codes
 * Admin only: Create a new promo code
 */
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { code, discount_percent, expiry_date, is_active } = req.body;

    if (!code || !discount_percent || !expiry_date) {
      return res.status(400).json({
        success: false,
        message: 'Code, discount percentage, and expiry date are required.'
      });
    }

    const cleanCode = code.trim().toUpperCase();
    const percent = parseFloat(discount_percent);

    if (percent <= 0 || percent > 100) {
      return res.status(400).json({ success: false, message: 'Discount percentage must be between 1% and 100%.' });
    }

    // Check duplicate
    const existing = db.prepare('SELECT id FROM promo_codes WHERE LOWER(code) = LOWER(?)').get(cleanCode);
    if (existing) {
      return res.status(409).json({ success: false, message: 'A promo code with this name already exists.' });
    }

    const stmt = db.prepare(`
      INSERT INTO promo_codes (code, discount_percent, expiry_date, is_active)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(
      cleanCode,
      percent,
      expiry_date,
      is_active !== undefined ? (is_active ? 1 : 0) : 1
    );

    const created = db.prepare('SELECT * FROM promo_codes WHERE id = ?').get(result.lastInsertRowid);

    logAudit(
      req.user.id,
      req.user.full_name,
      'PROMO_CREATED',
      'promo_codes',
      `Created promo code ${cleanCode} with ${percent}% discount (exp: ${expiry_date})`
    );

    res.status(201).json({ success: true, message: 'Promo code created successfully.', data: created });
  } catch (error) {
    console.error('Create promo code error:', error);
    res.status(500).json({ success: false, message: 'Failed to create promo code.' });
  }
});

/**
 * PUT & PATCH /api/promo-codes/:id/toggle
 * Admin only: Toggle promo active status
 */
const handleToggle = (req, res) => {
  try {
    const id = req.params.id;
    const promo = db.prepare('SELECT * FROM promo_codes WHERE id = ?').get(id);

    if (!promo) {
      return res.status(404).json({ success: false, message: 'Promo code not found.' });
    }

    const newStatus = promo.is_active === 1 ? 0 : 1;
    db.prepare('UPDATE promo_codes SET is_active = ? WHERE id = ?').run(newStatus, id);

    logAudit(
      req.user.id,
      req.user.full_name,
      'PROMO_TOGGLED',
      'promo_codes',
      `Toggled promo code ${promo.code} status to ${newStatus === 1 ? 'ACTIVE' : 'INACTIVE'}`
    );

    res.json({
      success: true,
      message: `Promo code ${promo.code} is now ${newStatus === 1 ? 'Active' : 'Disabled'}.`,
      is_active: newStatus,
      data: { is_active: newStatus }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to toggle promo code.' });
  }
};

router.put('/:id/toggle', authenticateToken, requireAdmin, handleToggle);
router.patch('/:id/toggle', authenticateToken, requireAdmin, handleToggle);

/**
 * DELETE /api/promo-codes/:id
 * Admin only: Delete promo code
 */
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const id = req.params.id;
    const promo = db.prepare('SELECT * FROM promo_codes WHERE id = ?').get(id);

    if (!promo) {
      return res.status(404).json({ success: false, message: 'Promo code not found.' });
    }

    db.prepare('DELETE FROM promo_codes WHERE id = ?').run(id);

    logAudit(
      req.user.id,
      req.user.full_name,
      'PROMO_DELETED',
      'promo_codes',
      `Deleted promo code ${promo.code}`
    );

    res.json({ success: true, message: 'Promo code deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete promo code.' });
  }
});

module.exports = router;
