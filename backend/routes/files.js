const express = require('express');
const fs = require('fs');
const path = require('path');
const { FLAGS } = require('../config');

const router = express.Router();
const PUBLIC_DOCS = path.join(__dirname, '..', 'public_assets');

// GET /api/documents?file=conditions-generales.txt
// VULN: path traversal - le parametre "file" est concatene sans normalisation
// ni verification que le resultat reste dans PUBLIC_DOCS.
// Essaie : ?file=../config.js  ou  ?file=../../backend/config.js
router.get('/', (req, res) => {
  const requested = req.query.file;
  if (!requested) return res.status(400).json({ error: 'Parametre file requis' });

  const targetPath = path.join(PUBLIC_DOCS, requested);

  if (!fs.existsSync(targetPath)) {
    return res.status(404).json({ error: 'Fichier introuvable', path: requested });
  }

  const content = fs.readFileSync(targetPath, 'utf8');
  const response = { file: requested, content };

  if (!targetPath.startsWith(PUBLIC_DOCS)) {
    response.flag = FLAGS.PATH_TRAVERSAL;
  }
  res.json(response);
});

module.exports = router;
