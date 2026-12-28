# Suivi de progression — SkyHack Air

Coche au fur et à mesure. Volontairement **sans solution détaillée** : l'idée
est de pratiquer la méthode (reconnaissance → analyse → exploitation), pas de
suivre une recette. Si tu bloques longtemps sur une étape, demande un indice
plutôt que la solution complète.

## Phase 1 — Reconnaissance passive

- [ ] Lire le code source HTML de la page d'accueil (commentaires)
- [ ] Consulter `/robots.txt`
- [ ] Récupérer et lire les fichiers qu'il référence
- [ ] Identifier le framework backend via les en-têtes HTTP (`X-Powered-By`, etc.)

## Phase 2 — Reconnaissance active

- [ ] Cartographier les routes de l'API (`/api/...`) en observant le frontend
- [ ] Tester des identifiants de connexion invalides et observer les messages
      d'erreur renvoyés par le serveur (que révèlent-ils ?)
- [ ] Identifier le panel d'administration caché

## Phase 3 — Authentification

- [ ] Contourner le formulaire de connexion `/api/auth/login` sans connaître
      de mot de passe valide
- [ ] Forcer l'accès au panel admin par dictionnaire/brute-force (Hydra ou
      équivalent) contre `/admin-portal/login`

## Phase 4 — Injection

- [ ] Exploiter l'injection SQL sur la recherche de vols pour faire remonter
      des données d'une autre table que `flights`
- [ ] Exploiter la faille XSS stockée sur les avis d'un vol
- [ ] Exploiter l'injection de commande sur la génération de billet

## Phase 5 — Contrôle d'accès

- [ ] Consulter une réservation qui n'est pas la tienne (IDOR) en changeant
      simplement un identifiant numérique
- [ ] Lire un fichier en dehors du dossier de documents prévu (path traversal)
      sur l'endpoint de documents

## Phase 6 — Pour aller plus loin (pas encore présent dans le code)

Idées d'évolutions pour les prochaines séances, à activer une par une :
- Upload de fichier non filtré (webshell)
- SSRF sur une future fonctionnalité "vérifier le prix ailleurs"
- Rate limiting absent → déni de service applicatif simple
- Désérialisation non sûre si on ajoute un système de session alternatif
- CSRF sur les actions sensibles (aucun jeton CSRF actuellement)

---

**Note :** chaque faille exploitée avec succès affiche un flag `SKYHACK{...}`
directement dans l'interface. Ce n'est qu'une confirmation technique, pas un
objectif en soi — comprendre *pourquoi* la faille existe et comment la
corriger est le vrai exercice.
