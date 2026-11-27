/**
 * Hotels Routes (routes/hotels.js)
 * Public searching, filtering, and Admin CRUD for Hotels.
 */
const express = require('express');
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/hotels
 * Retrieve all hotels with filters (city, rating, min_price, max_price, capacity, search query)
 */
router.get('/', (req, res) => {
  try {
    const { city, rating, min_price, max_price, capacity, search } = req.query;

    let query = `
      SELECT h.*,
             COUNT(DISTINCT r.id) AS total_rooms,
             SUM(CASE WHEN r.is_available = 1 THEN 1 ELSE 0 END) AS available_rooms_count,
             MIN(r.price_per_night) AS min_price,
             MAX(r.price_per_night) AS max_price
      FROM hotels h
      LEFT JOIN rooms r ON h.id = r.hotel_id
      WHERE 1=1
    `;
    const params = [];

    if (city && city.trim() !== '') {
      query += ` AND (LOWER(h.city_en) LIKE LOWER(?) OR LOWER(h.city_ar) LIKE LOWER(?))`;
      params.push(`%${city.trim()}%`, `%${city.trim()}%`);
    }

    if (rating && !isNaN(rating)) {
      query += ` AND h.rating >= ?`;
      params.push(parseFloat(rating));
    }

    if (search && search.trim() !== '') {
      query += ` AND (
        LOWER(h.name_en) LIKE LOWER(?) OR
        LOWER(h.name_ar) LIKE LOWER(?) OR
        LOWER(h.description_en) LIKE LOWER(?) OR
        LOWER(h.description_ar) LIKE LOWER(?) OR
        LOWER(h.city_en) LIKE LOWER(?) OR
        LOWER(h.city_ar) LIKE LOWER(?)
      )`;
      const s = `%${search.trim()}%`;
      params.push(s, s, s, s, s, s);
    }

    query += ` GROUP BY h.id`;

    // Having clauses for aggregate price & capacity filtering
    const havingConditions = [];
    if (min_price && !isNaN(min_price)) {
      havingConditions.push(`MIN(r.price_per_night) >= ?`);
      params.push(parseFloat(min_price));
    }

    if (max_price && !isNaN(max_price)) {
      havingConditions.push(`MIN(r.price_per_night) <= ?`);
      params.push(parseFloat(max_price));
    }

    if (capacity && !isNaN(capacity)) {
      havingConditions.push(`MAX(r.capacity) >= ?`);
      params.push(parseInt(capacity));
    }

    if (havingConditions.length > 0) {
      query += ` HAVING ` + havingConditions.join(' AND ');
    }

    query += ` ORDER BY h.rating DESC, h.id ASC`;

    const hotels = db.prepare(query).all(...params);

    res.json({
      success: true,
      count: hotels.length,
      data: hotels
    });
  } catch (error) {
    console.error('Fetch hotels error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve hotels list.' });
  }
});

/**
 * GET /api/hotels/:id
 * Retrieve hotel details along with its rooms
 */
router.get('/:id', (req, res) => {
  try {
    const hotelId = req.params.id;
    const hotel = db.prepare('SELECT * FROM hotels WHERE id = ?').get(hotelId);

    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found.' });
    }

    const rooms = db.prepare('SELECT * FROM rooms WHERE hotel_id = ? ORDER BY price_per_night ASC').all(hotelId);

    res.json({
      success: true,
      data: {
        ...hotel,
        rooms
      }
    });
  } catch (error) {
    console.error('Fetch hotel by id error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve hotel details.' });
  }
});

/**
 * POST /api/hotels
 * Admin only: Create a new hotel
 */
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { name_en, name_ar, city_en, city_ar, description_en, description_ar, rating, image_url } = req.body;

    if (!name_en || !name_ar || !city_en || !city_ar) {
      return res.status(400).json({
        success: false,
        message: 'Name (EN/AR) and City (EN/AR) are required.'
      });
    }

    const stmt = db.prepare(`
      INSERT INTO hotels (name_en, name_ar, city_en, city_ar, description_en, description_ar, rating, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      name_en.trim(),
      name_ar.trim(),
      city_en.trim(),
      city_ar.trim(),
      description_en ? description_en.trim() : '',
      description_ar ? description_ar.trim() : '',
      rating ? parseFloat(rating) : 5.0,
      image_url ? image_url.trim() : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'
    );

    const createdHotel = db.prepare('SELECT * FROM hotels WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Hotel created successfully.',
      data: createdHotel
    });
  } catch (error) {
    console.error('Create hotel error:', error);
    res.status(500).json({ success: false, message: 'Failed to create hotel.' });
  }
});

/**
 * PUT /api/hotels/:id
 * Admin only: Update an existing hotel
 */
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const hotelId = req.params.id;
    const { name_en, name_ar, city_en, city_ar, description_en, description_ar, rating, image_url } = req.body;

    const existing = db.prepare('SELECT id FROM hotels WHERE id = ?').get(hotelId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Hotel not found.' });
    }

    db.prepare(`
      UPDATE hotels
      SET name_en = COALESCE(?, name_en),
          name_ar = COALESCE(?, name_ar),
          city_en = COALESCE(?, city_en),
          city_ar = COALESCE(?, city_ar),
          description_en = COALESCE(?, description_en),
          description_ar = COALESCE(?, description_ar),
          rating = COALESCE(?, rating),
          image_url = COALESCE(?, image_url)
      WHERE id = ?
    `).run(
      name_en ? name_en.trim() : null,
      name_ar ? name_ar.trim() : null,
      city_en ? city_en.trim() : null,
      city_ar ? city_ar.trim() : null,
      description_en ? description_en.trim() : null,
      description_ar ? description_ar.trim() : null,
      rating !== undefined ? parseFloat(rating) : null,
      image_url ? image_url.trim() : null,
      hotelId
    );

    const updatedHotel = db.prepare('SELECT * FROM hotels WHERE id = ?').get(hotelId);

    res.json({
      success: true,
      message: 'Hotel updated successfully.',
      data: updatedHotel
    });
  } catch (error) {
    console.error('Update hotel error:', error);
    res.status(500).json({ success: false, message: 'Failed to update hotel.' });
  }
});

/**
 * DELETE /api/hotels/:id
 * Admin only: Delete hotel (cascades to rooms)
 */
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const hotelId = req.params.id;
    const existing = db.prepare('SELECT id FROM hotels WHERE id = ?').get(hotelId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Hotel not found.' });
    }

    db.prepare('DELETE FROM hotels WHERE id = ?').run(hotelId);

    res.json({
      success: true,
      message: 'Hotel and associated rooms deleted successfully.'
    });
  } catch (error) {
    console.error('Delete hotel error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete hotel.' });
  }
});

module.exports = router;
