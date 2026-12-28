const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');

// VULN: le secret JWT est faible ('skyhack2024') -> forgeable si devine/brute-force.
function requireAuth(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'Token manquant' });

  const token = header.replace('Bearer ', '');
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalide', detail: err.message });
  }
}

// VULN: la verification de role se base uniquement sur le champ "role" du JWT,
// que le JWT lui-meme n'a aucune protection d'integrite forte (secret faible).
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acces reserve aux administrateurs' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
