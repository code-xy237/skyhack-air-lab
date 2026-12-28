// Cree le schema et insere des donnees de demo.
// A executer avec : npm run seed (depuis backend/)
const db = require('./database');

db.exec(`
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS flights;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS reviews;

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,      -- VULN: stocke en clair, volontairement
  email TEXT,
  role TEXT DEFAULT 'customer',
  secret_note TEXT             -- VULN: donnee "privee" exfiltrable par IDOR/SQLi
);

CREATE TABLE flights (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  airline TEXT,
  origin TEXT,
  destination TEXT,
  departure_date TEXT,
  price REAL,
  seats_available INTEGER
);

CREATE TABLE bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  flight_id INTEGER,
  passenger_name TEXT,
  status TEXT DEFAULT 'confirmed',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  flight_id INTEGER,
  username TEXT,
  comment TEXT,                -- VULN: affiche sans echappement cote frontend (XSS stockee)
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

const insertUser = db.prepare(
  'INSERT INTO users (username, password, email, role, secret_note) VALUES (?, ?, ?, ?, ?)'
);

// VULN: comptes de demo avec mots de passe faibles / previsibles.
// Utile pour pratiquer le brute-force (Hydra) sur /admin-portal/login ou /api/auth/login.
insertUser.run('admin', 'admin123', 'admin@skyhack.local', 'admin', 'Cle API prod: SKY-PROD-9f8a2e - a ne jamais exposer');
insertUser.run('jlink', 'password1', 'jlink@example.com', 'customer', "Numero de passeport: 00X123456 - voyage prevu avec sa soeur");
insertUser.run('marie', 'marie2024', 'marie@example.com', 'customer', 'Allergie alimentaire: arachides');
insertUser.run('paul', 'qwerty', 'paul@example.com', 'customer', 'Code promo perso: PAUL-VIP-15');

const insertFlight = db.prepare(
  'INSERT INTO flights (airline, origin, destination, departure_date, price, seats_available) VALUES (?, ?, ?, ?, ?, ?)'
);

const flights = [
  ['SkyHack Air', 'Douala', 'Paris', '2027-01-15', 450000, 42],
  ['SkyHack Air', 'Douala', 'Yaounde', '2027-01-10', 35000, 120],
  ['SkyHack Air', 'Yaounde', 'Bruxelles', '2027-02-02', 410000, 18],
  ['SkyHack Air', 'Douala', 'Istanbul', '2027-01-28', 380000, 5],
  ['SkyHack Air', 'Douala', 'Dubai', '2027-03-05', 520000, 30],
  ['SkyHack Air', 'Paris', 'Douala', '2027-01-20', 460000, 60],
];
flights.forEach((f) => insertFlight.run(...f));

const insertReview = db.prepare(
  'INSERT INTO reviews (flight_id, username, comment) VALUES (?, ?, ?)'
);
insertReview.run(1, 'marie', 'Tres bon vol, personnel agreable.');
insertReview.run(1, 'paul', 'Correct mais retard au depart.');

console.log('Base de donnees initialisee : backend/db/skyhack.db');
console.log('Comptes de demo crees (voir code source pour les mots de passe).');
