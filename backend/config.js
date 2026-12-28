// Configuration centrale du lab.
// VULN: secret JWT faible et predictible (bruteforçable / devinable).
module.exports = {
  JWT_SECRET: 'skyhack2024',
  PORT: process.env.PORT || 4000,
  // Identifiants admin "caches" derriere une URL non reference publiquement
  // (mais indiquee dans un commentaire HTML + listee dans robots.txt -> reco passive).
  ADMIN_PANEL_PATH: '/admin-portal',

  // Drapeaux renvoyes quand une vulnerabilite est exploitee avec succes.
  // Objectif : avoir une confirmation nette pendant les seances de hacking.
  FLAGS: {
    RECON: 'SKYHACK{recon_passive_robots_et_commentaires}',
    SQLI_LOGIN: 'SKYHACK{injection_sql_authentification_contournee}',
    SQLI_SEARCH: 'SKYHACK{injection_sql_union_recherche_vols}',
    IDOR_BOOKING: 'SKYHACK{idor_reservation_dautrui_consultee}',
    ADMIN_BRUTEFORCE: 'SKYHACK{bruteforce_admin_portal_reussi}',
    CMD_INJECTION: 'SKYHACK{injection_de_commande_generation_billet}',
    PATH_TRAVERSAL: 'SKYHACK{path_traversal_fichier_sensible_lu}',
  },
};
