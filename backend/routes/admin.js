const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const { JWT_SECRET, FLAGS } = require('../config');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /admin-portal/login
// VULN: pas de limitation de tentatives (rate limiting), pas de verrouillage de compte,
// identifiants faibles en base (admin / admin123) -> brute-forçable avec Hydra, ex:
//   hydra -l admin -P /usr/share/wordlists/rockyou.txt localhost -s 4000 \
//     http-post-form "/admin-portal/login:username=^USER^&password=^PASS^:Identifiants invalides"
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = db
    .prepare('SELECT * FROM users WHERE username = ? AND role = ?')
    .get(username, 'admin');

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({ message: 'Connexion admin reussie', token, flag: FLAGS.ADMIN_BRUTEFORCE });
});

// GET /admin-portal/dashboard -> necessite un token admin valide
router.get('/dashboard', requireAuth, requireAdmin, (req, res) => {
  const users = db.prepare('SELECT id, username, email, role, secret_note FROM users').all();
  const bookings = db.prepare('SELECT * FROM bookings').all();
  res.json({ users, bookings });
});

module.exports = router;
