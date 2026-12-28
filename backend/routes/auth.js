const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const { JWT_SECRET, FLAGS } = require('../config');

const router = express.Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { username, password, email } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username et password requis' });
  }
  try {
    const stmt = db.prepare(
      'INSERT INTO users (username, password, email, role, secret_note) VALUES (?, ?, ?, ?, ?)'
    );
    const info = stmt.run(username, password, email || null, 'customer', '');
    return res.json({ message: 'Compte cree', userId: info.lastInsertRowid });
  } catch (err) {
    // VULN: message d'erreur verbeux (fuite d'infos techniques / stack).
    return res.status(500).json({ error: 'Erreur SQL', detail: err.message });
  }
});

// POST /api/auth/login
// VULN: injection SQL -> la requete est construite par concatenation de chaines.
// Essaie par exemple : username = admin' OR '1'='1' --
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username et password requis' });
  }

  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;

  let rows;
  try {
    rows = db.prepare(query).all();
  } catch (err) {
    // VULN: la stack trace et la requete SQL fautive sont renvoyees au client.
    return res.status(500).json({ error: 'Erreur lors de la requete', query, detail: err.message });
  }

  if (rows.length === 0) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }

  const user = rows[0];
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '2h' }
  );

  const response = {
    message: 'Connexion reussie',
    token,
    user: { id: user.id, username: user.username, role: user.role },
  };

  // Si la requete a matche plus d'une ligne ou a clairement ete contournee
  // (mot de passe different de celui stocke), on considere l'injection reussie.
  if (rows.length > 1 || user.password !== password) {
    response.flag = FLAGS.SQLI_LOGIN;
  }

  return res.json(response);
});

module.exports = router;
