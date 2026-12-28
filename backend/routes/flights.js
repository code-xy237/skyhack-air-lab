const express = require('express');
const db = require('../db/database');
const { FLAGS } = require('../config');

const router = express.Router();

// GET /api/flights -> liste complete (pour la page d'accueil)
router.get('/', (req, res) => {
  const flights = db.prepare('SELECT * FROM flights').all();
  res.json(flights);
});

// GET /api/flights/search?origin=...&destination=...
// VULN: injection SQL par concatenation directe des parametres de recherche.
// Permet une UNION SELECT pour exfiltrer d'autres tables (ex: users).
router.get('/search', (req, res) => {
  const origin = req.query.origin || '';
  const destination = req.query.destination || '';

  const query = `SELECT * FROM flights WHERE origin LIKE '%${origin}%' AND destination LIKE '%${destination}%'`;

  let rows;
  try {
    rows = db.prepare(query).all();
  } catch (err) {
    return res.status(500).json({ error: 'Erreur lors de la recherche', query, detail: err.message });
  }

  const response = { results: rows };

  // Heuristique : SQLite nomme les colonnes d'une UNION d'apres le premier SELECT,
  // donc on ne peut pas detecter l'injection par nom de colonne. On verifie plutot
  // si une valeur typiquement numerique ("price") est devenue une chaine de texte,
  // ce qui n'arrive jamais avec les donnees de vols legitimes.
  const leaked = rows.some((r) => typeof r.price === 'string');
  if (leaked) {
    response.flag = FLAGS.SQLI_SEARCH;
  }

  res.json(response);
});

module.exports = router;
