const express = require('express');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');
const { FLAGS } = require('../config');

const router = express.Router();

// POST /api/bookings -> creer une reservation (authentifie)
router.post('/', requireAuth, (req, res) => {
  const { flight_id, passenger_name } = req.body;
  if (!flight_id || !passenger_name) {
    return res.status(400).json({ error: 'flight_id et passenger_name requis' });
  }
  const stmt = db.prepare(
    'INSERT INTO bookings (user_id, flight_id, passenger_name) VALUES (?, ?, ?)'
  );
  const info = stmt.run(req.user.id, flight_id, passenger_name);
  res.json({ message: 'Reservation creee', bookingId: info.lastInsertRowid });
});

// GET /api/bookings/me -> mes reservations
router.get('/me', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM bookings WHERE user_id = ?')
    .all(req.user.id);
  res.json(rows);
});

// GET /api/bookings/:id -> details d'une reservation
// VULN: IDOR - aucune verification que la reservation appartient bien
// a l'utilisateur authentifie. Les IDs sont sequentiels et devinables.
router.get('/:id', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Reservation introuvable' });

  const response = { booking: row };
  if (row.user_id !== req.user.id) {
    response.flag = FLAGS.IDOR_BOOKING;
  }
  res.json(response);
});

module.exports = router;
