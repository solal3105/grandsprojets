/* Adresses hors du site vitrine.
 *
 * Centralisées ici parce qu'elles sortent du routeur Vue : le site est servi à
 * la racine, ces pages sont d'autres applications du même domaine. Les
 * recopier dans un composant, c'est se garantir d'en oublier une le jour où
 * une adresse bouge. */

export const SITE_URL = 'https://openprojets.com'

/* La boîte de VAZY, l'éditeur, imprimée aussi sur la carte postale du salon :
 * c'est là qu'on écrit pour exercer ses droits sur ses données. */
export const CONTACT_EMAIL = 'contact@vazy.app'

// Démo salon : le visiteur tape sa commune, la carte se construit sous ses yeux.
export const DEMO_KIOSK_URL = `${SITE_URL}/demo/`

// Toutes les villes qui ont une carte, rangées par région (pré-rendu edge ville-hub).
export const VILLES_URL = `${SITE_URL}/ville/`

// L'écran des communes du stand : /kiosk redirige vers /cartes/?kiosk=1 (_redirects).
export const KIOSK_URL = `${SITE_URL}/kiosk`

/* Le même écran ouvert dans l'écran du salon (/video) : la barre du salon y
 * porte le titre et le seul bouton de retour. L'adresse reste relative, parce
 * que le salon ne pilote une page (ses retours, ses liens, ses gestes) que si
 * elle partage son origine. */
export const SALON_COMMUNES_PATH = '/cartes/?kiosk=1&salon=1'

/* La carte postale, outil de salon de carte-src : seule, puis dans l'écran du
 * salon, où sa marque ne mène plus au site. */
export const CARTE_POSTALE_URL = '/carte-postale/'
export const SALON_CARTE_POSTALE_PATH = `${CARTE_POSTALE_URL}?salon=1`

/* L'application d'une collectivité : /ville/{ville}/{module}.
 *
 * Les trois modules publics ont chacun leur adresse, et la carte est le
 * module par défaut. Une clé qui n'est pas un module public retombe sur la
 * carte : l'application ignore de toute façon un module qui n'est pas actif
 * sur la ville, donc un espace mal choisi se voit tout de suite. */
export const PUBLIC_MODULES = ['carte', 'travaux', 'participer']
export const spaceUrl = (city, moduleKey = 'carte') =>
  `${SITE_URL}/ville/${city}/${PUBLIC_MODULES.includes(moduleKey) ? moduleKey : 'carte'}`

// Espace de démonstration Métropole de Lyon, alimenté pour de vrai.
export const MAP_LYON_URL = spaceUrl('metropole-lyon')

/* Notre fiche éditeur au catalogue de l'UGAP : c'est là que la collectivité
 * demande son devis, la commande passant par la centrale et non par nous. */
export const UGAP_FICHE_URL = 'https://www.ugap.fr/editeurs-logiciels/vazy-f34665'
