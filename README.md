# SkyHack Air — lab de pentest local (site de vente de billets d'avion)

**⚠️ Usage strictement local et personnel.** Ce site est volontairement truffé de
vulnérabilités web classiques, pour s'entraîner à la reconnaissance et à
l'exploitation. Ne le déployez jamais sur un hébergeur public (Vercel, etc.),
ne l'exposez jamais sur un réseau partagé ou sur Internet, et n'utilisez les
techniques pratiquées ici que sur ce lab ou sur des cibles pour lesquelles
vous avez une autorisation explicite.

## Stack

- Backend : Node.js + Express + SQLite (`better-sqlite3`)
- Frontend : React + Vite
- Pas de Docker nécessaire, tout tourne en local avec Node.js

## Installation

```bash
# 1. Backend
cd backend
npm install
npm run seed        # crée et peuple backend/db/skyhack.db
npm start            # démarre l'API sur http://localhost:4000

# 2. Frontend (dans un autre terminal)
cd frontend
npm install
npm run dev           # démarre le site sur http://localhost:5173
```

Ouvre ensuite `http://localhost:5173` dans ton navigateur (le frontend Vite
redirige automatiquement les appels `/api/*` vers le backend sur le port 4000).

## Comptes de démonstration

| Utilisateur | Mot de passe | Rôle     |
|---|---|---|
| admin | admin123 | admin |
| jlink | password1 | customer |
| marie | marie2024 | customer |
| paul | qwerty | customer |

Ces mots de passe sont volontairement faibles (utile pour les tests de
brute-force / dictionnaire).

## Réinitialiser le lab

Pour repartir d'une base propre après une session de hacking :

```bash
cd backend
rm -f db/skyhack.db db/skyhack.db-shm db/skyhack.db-wal
rm -rf generated_tickets
npm run seed
```

## Progression

La liste des vulnérabilités introduites, sans leur solution, est dans
[`VULNERABILITIES.md`](./VULNERABILITIES.md). Chaque faille, une fois exploitée
avec succès, renvoie un "flag" (`SKYHACK{...}`) affiché directement dans
l'interface — un moyen simple de confirmer que l'exploitation a fonctionné.

Le site est conçu pour évoluer : à mesure que tu avances dans ta formation
(recon passive/active, injection, authentification, payloads, crack...), on
pourra ajouter de nouvelles routes et de nouvelles classes de vulnérabilités
(upload de fichiers, SSRF, désérialisation, etc.) sans casser ce qui existe
déjà.
