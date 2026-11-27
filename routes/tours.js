/**
 * Tours Routes (routes/tours.js)
 * Tourism packages, guided tours catalog, search, and Admin CRUD.
 */
const express = require('express');
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/tours
 * List tours with filters (destination, duration_days, max_price, available_seats, search)
 */
router.get('/', (req, res) => {
  try {
    const { destination, duration_days, max_price, min_seats, search } = req.query;

    let query = `SELECT * FROM tours WHERE 1=1`;
    const params = [];

    if (destination && destination.trim() !== '') {
      query += ` AND (LOWER(destination_en) LIKE LOWER(?) OR LOWER(destination_ar) LIKE LOWER(?))`;
      params.push(`%${destination.trim()}%`, `%${destination.trim()}%`);
    }

    if (duration_days && !isNaN(duration_days)) {
      query += ` AND duration_days = ?`;
      params.push(parseInt(duration_days));
    }

    if (max_price && !isNaN(max_price)) {
      query += ` AND price_per_person <= ?`;
      params.push(parseFloat(max_price));
    }

    if (min_seats && !isNaN(min_seats)) {
      query += ` AND available_seats >= ?`;
      params.push(parseInt(min_seats));
    }

    if (search && search.trim() !== '') {
      query += ` AND (
        LOWER(title_en) LIKE LOWER(?) OR
        LOWER(title_ar) LIKE LOWER(?) OR
        LOWER(destination_en) LIKE LOWER(?) OR
        LOWER(destination_ar) LIKE LOWER(?)
      )`;
      const s = `%${search.trim()}%`;
      params.push(s, s, s, s);
    }

    query += ` ORDER BY duration_days ASC, price_per_person ASC`;

    const tours = db.prepare(query).all(...params);

    res.json({
      success: true,
      count: tours.length,
      data: tours
    });
  } catch (error) {
    console.error('Fetch tours error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve tours.' });
  }
});

/**
 * GET /api/tours/:id
 * Retrieve single tour by ID
 */
router.get('/:id', (req, res) => {
  try {
    const tour = db.prepare('SELECT * FROM tours WHERE id = ?').get(req.params.id);
    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found.' });
    }
    res.json({ success: true, data: tour });
  } catch (error) {
    console.error('Fetch tour error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve tour details.' });
  }
});

/**
 * POST /api/tours
 * Admin only: Create a new tour package
 */
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { title_en, title_ar, destination_en, destination_ar, duration_days, price_per_person, available_seats, image_url } = req.body;

    if (!title_en || !title_ar || !destination_en || !destination_ar || !price_per_person) {
      return res.status(400).json({
        success: false,
        message: 'Title (EN/AR), Destination (EN/AR), and Price per person are required.'
      });
    }

    const stmt = db.prepare(`
      INSERT INTO tours (title_en, title_ar, destination_en, destination_ar, duration_days, price_per_person, available_seats, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      title_en.trim(),
      title_ar.trim(),
      destination_en.trim(),
      destination_ar.trim(),
      duration_days ? parseInt(duration_days) : 1,
      parseFloat(price_per_person),
      available_seats !== undefined ? parseInt(available_seats) : 10,
      image_url ? image_url.trim() : 'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1000&q=80'
    );

    const createdTour = db.prepare('SELECT * FROM tours WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Tour package created successfully.',
      data: createdTour
    });
  } catch (error) {
    console.error('Create tour error:', error);
    res.status(500).json({ success: false, message: 'Failed to create tour.' });
  }
});

/**
 * PUT /api/tours/:id
 * Admin only: Update an existing tour
 */
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const tourId = req.params.id;
    const { title_en, title_ar, destination_en, destination_ar, duration_days, price_per_person, available_seats, image_url } = req.body;

    const existing = db.prepare('SELECT id FROM tours WHERE id = ?').get(tourId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Tour not found.' });
    }

    db.prepare(`
      UPDATE tours
      SET title_en = COALESCE(?, title_en),
          title_ar = COALESCE(?, title_ar),
          destination_en = COALESCE(?, destination_en),
          destination_ar = COALESCE(?, destination_ar),
          duration_days = COALESCE(?, duration_days),
          price_per_person = COALESCE(?, price_per_person),
          available_seats = COALESCE(?, available_seats),
          image_url = COALESCE(?, image_url)
      WHERE id = ?
    `).run(
      title_en ? title_en.trim() : null,
      title_ar ? title_ar.trim() : null,
      destination_en ? destination_en.trim() : null,
      destination_ar ? destination_ar.trim() : null,
      duration_days !== undefined ? parseInt(duration_days) : null,
      price_per_person !== undefined ? parseFloat(price_per_person) : null,
      available_seats !== undefined ? parseInt(available_seats) : null,
      image_url ? image_url.trim() : null,
      tourId
    );

    const updated = db.prepare('SELECT * FROM tours WHERE id = ?').get(tourId);

    res.json({
      success: true,
      message: 'Tour updated successfully.',
      data: updated
    });
  } catch (error) {
    console.error('Update tour error:', error);
    res.status(500).json({ success: false, message: 'Failed to update tour.' });
  }
});

/**
 * DELETE /api/tours/:id
 * Admin only: Delete tour
 */
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const tourId = req.params.id;
    const existing = db.prepare('SELECT id FROM tours WHERE id = ?').get(tourId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Tour not found.' });
    }

    db.prepare('DELETE FROM tours WHERE id = ?').run(tourId);

    res.json({
      success: true,
      message: 'Tour deleted successfully.'
    });
  } catch (error) {
    console.error('Delete tour error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete tour.' });
  }
});

module.exports = router;
