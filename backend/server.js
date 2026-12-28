const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { PORT, ADMIN_PANEL_PATH, FLAGS } = require('./config');

const authRoutes = require('./routes/auth');
const flightsRoutes = require('./routes/flights');
const bookingsRoutes = require('./routes/bookings');
const reviewsRoutes = require('./routes/reviews');
const ticketRoutes = require('./routes/ticket');
const filesRoutes = require('./routes/files');
const adminRoutes = require('./routes/admin');

const app = express();

// VULN: X-Powered-By: Express reste actif par defaut (fingerprinting facile en reco passive).
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Reconnaissance passive ---
// VULN: robots.txt revele l'existence de chemins "caches" plutot que de les proteger.
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nDisallow: ${ADMIN_PANEL_PATH}\nDisallow: /api/documents\nDisallow: /backend-notes.txt\n`
  );
});

// VULN: fichier de notes internes laisse accessible a la racine du site statique
// (sera copie dans frontend/public pour etre servi tel quel).

app.use('/api/auth', authRoutes);
app.use('/api/flights', flightsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/documents', filesRoutes);
app.use(ADMIN_PANEL_PATH, adminRoutes);

// Sert le frontend compile (npm run build cote frontend) s'il existe.
const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (req, res) => {
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
}

// VULN: handler d'erreur generique qui renvoie la stack complete (information disclosure).
app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Erreur serveur', stack: err.stack });
});

app.listen(PORT, () => {
  console.log(`SkyHack Air (backend vulnerable) demarre sur http://localhost:${PORT}`);
  console.log(`Panel admin cache sur : http://localhost:${PORT}${ADMIN_PANEL_PATH}/login (POST)`);
  console.log('Rappel : usage local uniquement, ne jamais exposer publiquement.');
});
