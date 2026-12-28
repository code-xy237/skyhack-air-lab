const express = require('express');
const db = require('../db/database');

const router = express.Router();

// GET /api/reviews/:flightId
router.get('/:flightId', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM reviews WHERE flight_id = ? ORDER BY id DESC')
    .all(req.params.flightId);
  res.json(rows);
});

// POST /api/reviews
// VULN: aucune validation/echappement du champ "comment". Stocke tel quel,
// et affiche cote frontend avec dangerouslySetInnerHTML -> XSS stockee.
router.post('/', (req, res) => {
  const { flight_id, username, comment } = req.body;
  if (!flight_id || !username || !comment) {
    return res.status(400).json({ error: 'flight_id, username et comment requis' });
  }
  const stmt = db.prepare(
    'INSERT INTO reviews (flight_id, username, comment) VALUES (?, ?, ?)'
  );
  const info = stmt.run(flight_id, username, comment);
  res.json({ message: 'Avis publie', reviewId: info.lastInsertRowid });
});

module.exports = router;
