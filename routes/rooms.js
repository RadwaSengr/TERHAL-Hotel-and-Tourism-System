/**
 * Rooms Routes (routes/rooms.js)
 * Room retrieval, availability filtering, and Admin CRUD.
 */
const express = require('express');
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/rooms
 * List rooms with optional filters
 */
router.get('/', (req, res) => {
  try {
    const { hotel_id, capacity, is_available, max_price, city } = req.query;

    let query = `
      SELECT r.*,
             h.name_en AS hotel_name_en,
             h.name_ar AS hotel_name_ar,
             h.city_en,
             h.city_ar,
             h.rating AS hotel_rating
      FROM rooms r
      JOIN hotels h ON r.hotel_id = h.id
      WHERE 1=1
    `;
    const params = [];

    if (hotel_id) {
      query += ` AND r.hotel_id = ?`;
      params.push(parseInt(hotel_id));
    }

    if (is_available !== undefined && is_available !== '') {
      query += ` AND r.is_available = ?`;
      params.push(parseInt(is_available));
    }

    if (capacity && !isNaN(capacity)) {
      query += ` AND r.capacity >= ?`;
      params.push(parseInt(capacity));
    }

    if (max_price && !isNaN(max_price)) {
      query += ` AND r.price_per_night <= ?`;
      params.push(parseFloat(max_price));
    }

    if (city && city.trim() !== '') {
      query += ` AND (LOWER(h.city_en) LIKE LOWER(?) OR LOWER(h.city_ar) LIKE LOWER(?))`;
      params.push(`%${city.trim()}%`, `%${city.trim()}%`);
    }

    query += ` ORDER BY r.price_per_night ASC`;

    const rooms = db.prepare(query).all(...params);

    res.json({
      success: true,
      count: rooms.length,
      data: rooms
    });
  } catch (error) {
    console.error('Fetch rooms error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve rooms.' });
  }
});

/**
 * GET /api/rooms/:id
 * Retrieve single room by ID
 */
router.get('/:id', (req, res) => {
  try {
    const room = db.prepare(`
      SELECT r.*,
             h.name_en AS hotel_name_en,
             h.name_ar AS hotel_name_ar,
             h.city_en,
             h.city_ar,
             h.rating AS hotel_rating
      FROM rooms r
      JOIN hotels h ON r.hotel_id = h.id
      WHERE r.id = ?
    `).get(req.params.id);

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }

    res.json({ success: true, data: room });
  } catch (error) {
    console.error('Fetch room error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve room details.' });
  }
});

/**
 * POST /api/rooms
 * Admin only: Create a new room
 */
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { hotel_id, room_type_en, room_type_ar, price_per_night, capacity, amenities, is_available, image_url } = req.body;

    if (!hotel_id || !room_type_en || !room_type_ar || !price_per_night) {
      return res.status(400).json({
        success: false,
        message: 'Hotel ID, room type (EN/AR), and price per night are required.'
      });
    }

    // Verify hotel exists
    const hotel = db.prepare('SELECT id FROM hotels WHERE id = ?').get(hotel_id);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Parent hotel not found.' });
    }

    const stmt = db.prepare(`
      INSERT INTO rooms (hotel_id, room_type_en, room_type_ar, price_per_night, capacity, amenities, is_available, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      parseInt(hotel_id),
      room_type_en.trim(),
      room_type_ar.trim(),
      parseFloat(price_per_night),
      capacity ? parseInt(capacity) : 2,
      amenities ? amenities.trim() : 'WiFi, Private Bathroom, Smart TV',
      is_available !== undefined ? parseInt(is_available) : 1,
      image_url ? image_url.trim() : 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80'
    );

    const createdRoom = db.prepare('SELECT * FROM rooms WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Room created successfully.',
      data: createdRoom
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ success: false, message: 'Failed to create room.' });
  }
});

/**
 * PUT /api/rooms/:id
 * Admin only: Update room
 */
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const roomId = req.params.id;
    const { hotel_id, room_type_en, room_type_ar, price_per_night, capacity, amenities, is_available, image_url } = req.body;

    const existing = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }

    db.prepare(`
      UPDATE rooms
      SET hotel_id = COALESCE(?, hotel_id),
          room_type_en = COALESCE(?, room_type_en),
          room_type_ar = COALESCE(?, room_type_ar),
          price_per_night = COALESCE(?, price_per_night),
          capacity = COALESCE(?, capacity),
          amenities = COALESCE(?, amenities),
          is_available = COALESCE(?, is_available),
          image_url = COALESCE(?, image_url)
      WHERE id = ?
    `).run(
      hotel_id ? parseInt(hotel_id) : null,
      room_type_en ? room_type_en.trim() : null,
      room_type_ar ? room_type_ar.trim() : null,
      price_per_night !== undefined ? parseFloat(price_per_night) : null,
      capacity !== undefined ? parseInt(capacity) : null,
      amenities !== undefined ? amenities.trim() : null,
      is_available !== undefined ? parseInt(is_available) : null,
      image_url ? image_url.trim() : null,
      roomId
    );

    const updated = db.prepare('SELECT * FROM rooms WHERE id = ?').get(roomId);

    res.json({
      success: true,
      message: 'Room updated successfully.',
      data: updated
    });
  } catch (error) {
    console.error('Update room error:', error);
    res.status(500).json({ success: false, message: 'Failed to update room.' });
  }
});

/**
 * PATCH /api/rooms/:id/availability
 * Admin: Quick toggle of availability status
 */
router.patch('/:id/availability', authenticateToken, requireAdmin, (req, res) => {
  try {
    const roomId = req.params.id;
    const room = db.prepare('SELECT is_available FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }

    const newStatus = room.is_available === 1 ? 0 : 1;
    db.prepare('UPDATE rooms SET is_available = ? WHERE id = ?').run(newStatus, roomId);

    res.json({
      success: true,
      message: `Room availability updated to ${newStatus === 1 ? 'Available' : 'Booked/Unavailable'}.`,
      is_available: newStatus
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to toggle availability.' });
  }
});

/**
 * DELETE /api/rooms/:id
 * Admin only: Delete room
 */
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const roomId = req.params.id;
    const existing = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }

    db.prepare('DELETE FROM rooms WHERE id = ?').run(roomId);

    res.json({
      success: true,
      message: 'Room deleted successfully.'
    });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete room.' });
  }
});

module.exports = router;
