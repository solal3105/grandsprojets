/**
 * Ce que le site sert, au même chemin que dans le dépôt : la liste que
 * scripts/publier.mjs recopie dans publication/, et que l'essai 0.106 tient
 * à jour avec les réécritures et les pages.
 */
export const ENTREES = [
  '_headers',
  '_redirects',
  'robots.txt',
  'favicon.ico',
  'apple-touch-icon.png',
  'home',                    // site vitrine prérendu (home-src)
  'admin',                   // administration (admin-src)
  'carte-publique',          // carte, fiches, villes, compte, démo (carte-src)
  'modules',                 // scripts partagés chargés par les pages
  'charte',                  // police Geist et charte de la gamme
  'img',
  'video',
  // Documents publics envoyés par adresse (marchés publics), liés nulle part sur le site
  'docs/engagements/accessibilite-ecoconception.html',
  'docs/engagements/Open-Projets-Accessibilite-Ecoconception.pdf',
  'docs/cahier-des-charges/cahier-des-charges-fonctionnel.html',
];
