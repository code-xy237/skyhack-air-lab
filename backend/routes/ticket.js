const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');
const { FLAGS } = require('../config');

const router = express.Router();
const TICKETS_DIR = path.join(__dirname, '..', 'generated_tickets');
if (!fs.existsSync(TICKETS_DIR)) fs.mkdirSync(TICKETS_DIR, { recursive: true });

// POST /api/tickets/:bookingId/generate
// VULN: injection de commande - le nom du passager (controlable par l'utilisateur
// via la reservation) est injecte tel quel dans une commande shell.
// Essaie un passenger_name du type :  Jean; touch /tmp/pwned ; echo
router.post('/:bookingId/generate', requireAuth, (req, res) => {
  const booking = db
    .prepare('SELECT * FROM bookings WHERE id = ?')
    .get(req.params.bookingId);
  if (!booking) return res.status(404).json({ error: 'Reservation introuvable' });

  const outFile = path.join(TICKETS_DIR, `ticket_${booking.id}.txt`);

  // Construction dangereuse de la commande shell (pas de execFile/sanitisation).
  const cmd = `echo "Billet SkyHack Air - Passager: ${booking.passenger_name} - Reservation #${booking.id}" > "${outFile}"`;

  exec(cmd, (err, stdout, stderr) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur de generation', detail: stderr || err.message });
    }
    const content = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : '';
    const response = { message: 'Billet genere', file: `ticket_${booking.id}.txt`, preview: content };

    // Si un marqueur de preuve (fichier /tmp/pwned_skyhack ou sortie inhabituelle) est detecte,
    // on considere l'injection de commande comme reussie.
    if (fs.existsSync('/tmp/pwned_skyhack')) {
      response.flag = FLAGS.CMD_INJECTION;
    }
    res.json(response);
  });
});

module.exports = router;
