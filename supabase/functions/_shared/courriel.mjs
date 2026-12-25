/* ============================================================================
   GABARIT COMMUN DES E-MAILS DE LA GAMME OPEN PROJETS

   Tous les messages que la gamme envoie (lien de connexion, invitation,
   carte de démonstration, estimation, messages du module Signalement, et
   ceux de Chantiers et d'OpenArrêté) passent par ce fichier : une enveloppe,
   quelques blocs, rien d'autre. Chaque message ne compose que son contenu.

   Chantiers (dépôt ozon) en garde une copie exacte, que son test
   `npm run test:charte` compare à ce fichier, comme la charte : le gabarit
   se change ici, puis `npm run charte:recopier` dans ozon.

   Il vit sous supabase/functions/_shared/, au même chemin que sa copie dans
   Chantiers, dont les fonctions Supabase le prennent dans `_shared` (seul
   dossier que Supabase déploie avec une fonction) : `charte:recopier` le lit
   à ce chemin. Les fonctions Netlify d'ici l'importent par son chemin relatif.
   Aucune dépendance, aucun réseau : la suite Playwright l'importe tel quel.

   LA CHARTE. Un e-mail ne lit pas de feuille de style : les couleurs sont
   donc recopiées ici en hexadécimal, depuis charte/charte.css (clair) et sa
   classe `.dark` (converties de oklch). Le test unauth.courriel.spec.js relit
   la charte et échoue si une valeur s'en écarte : une charte se change dans
   charte/, puis ici. Même règle que partout : l'encre pour agir, la couleur
   d'un module pour dire d'où vient le message (une étiquette au-dessus du
   titre, avec l'icône du module), jamais sur un bouton.

   LA POLICE. Geist, servie par le site sous /charte/ : Apple Mail, Outlook
   pour Mac et iOS la chargent. Gmail et Outlook pour Windows ignorent les
   polices distantes et prennent la police système (San Francisco, Segoe UI,
   Roboto), proche de Geist. Outlook pour Windows, qui retombe sinon sur
   Times New Roman, reçoit Arial par un commentaire conditionnel.

   LES CLIENTS. Mise en page en tableaux (Outlook pour Windows ne connaît que
   ceux-là), styles en ligne (Gmail en retire une partie de la feuille), une
   feuille en tête pour le téléphone et le thème sombre seulement :
   `prefers-color-scheme` pour Apple Mail et Outlook pour Mac et iOS,
   `[data-ogsc]` et `[data-ogsb]` pour Outlook.com. Gmail assombrit seul le
   message : rien n'y dépend d'une image sur fond clair (le logo est une
   marque en couleur et un nom en texte, pas une image noire).
   ============================================================================ */

export const SITE = 'https://openprojets.com';

/**
 * Les produits de la gamme : où mène la marque en tête du message, et la
 * phrase du pied qui dit ce qu'est le produit. Le logo et la police restent
 * servis par le site d'Open Projets.
 */
export const PRODUITS = {
  'open-projets': { site: SITE, accroche: 'Open Projets, la carte des projets et des travaux de votre territoire.' },
  chantiers: { site: 'https://openprojets-chantiers.com', accroche: 'Open Projets Chantiers, les permissions de voirie, les arrêtés et les chantiers de votre territoire.' },
};

/** Les couleurs de la charte, en clair et en sombre (charte/charte.css). */
export const COULEURS = {
  clair: {
    fond: '#fafaf8', // --paper
    carte: '#ffffff', // --background
    filet: '#e5e5e5', // --border
    encre: '#0b0b0c', // --ink
    encreDouce: '#4b4b50', // --ink-soft
    encreMuette: '#6b6b70', // --ink-muted
    bouton: '#0b0b0c', // --primary
    boutonTexte: '#fafafa', // --primary-foreground
  },
  sombre: {
    fond: '#0a0a0a', // .dark --background
    carte: '#171717', // .dark --card
    filet: '#2e2e2e', // .dark --border (blanc à 10 % sur la carte)
    encre: '#fafafa', // .dark --foreground
    encreDouce: '#e5e5e5', // .dark --primary
    encreMuette: '#a1a1a1', // .dark --muted-foreground
    bouton: '#e5e5e5', // .dark --primary
    boutonTexte: '#171717', // .dark --primary-foreground
  },
};

/** Les modules : leur nom dans les messages et leur couleur (--mod-*). */
export const MODULES = {
  carte: { nom: 'Carte', clair: '#c4002a', sombre: '#f96e7f' },
  travaux: { nom: 'Travaux', clair: '#b45309', sombre: '#f59e09' },
  participer: { nom: 'Signalement', clair: '#1b5fa8', sombre: '#67aaed' },
  diagnostic: { nom: 'Diagnostic terrain', clair: '#7546cc', sombre: '#a791fa' },
  chantiers: { nom: 'Chantiers', clair: '#0b7a4a', sombre: '#53bd83' },
};

const C = COULEURS.clair;
const S = COULEURS.sombre;
const POLICE = "'Geist','Geist Variable',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export const echapper = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

/* ─── Les blocs ───────────────────────────────────────────────────────────
   Chacun reçoit du HTML déjà échappé par le message qui l'appelle (un texte
   saisi par quelqu'un passe par `echapper`), sauf les adresses et libellés
   des boutons et liens, échappés ici. */

/* Les espaces de la typographie française (avant « : ? ! » et dans les
   guillemets) deviennent insécables : un deux-points ne passe jamais seul à
   la ligne sur un téléphone. */
const insecables = (html) => html.replace(/ ([:?!»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;');

/** Un paragraphe du corps. */
export const texte = (html) => `<p class="op-texte" style="margin:0 0 16px;font-family:${POLICE};font-size:15px;line-height:1.6;color:${C.encreDouce};">${insecables(html)}</p>`;

/** Le geste principal, à l'encre, suivi de l'adresse en clair pour qui ne peut pas cliquer. */
export function bouton(url, libelle) {
  const u = echapper(url);
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="op-bouton" style="margin:8px 0 12px;"><tr>
<td class="op-bouton-fond" bgcolor="${C.bouton}" style="border-radius:10px;background:${C.bouton};">
<a href="${u}" class="op-bouton-lien" style="display:inline-block;padding:13px 22px;font-family:${POLICE};font-size:15px;font-weight:600;line-height:1.2;color:${C.boutonTexte};text-decoration:none;border-radius:10px;">${echapper(libelle)}</a>
</td></tr></table>
<p class="op-muet" style="margin:0 0 24px;font-family:${POLICE};font-size:12px;line-height:1.5;color:${C.encreMuette};word-break:break-all;">Le bouton ne s’ouvre pas ? Copiez cette adresse : <a href="${u}" class="op-muet" style="color:${C.encreMuette};text-decoration:underline;">${u}</a></p>`;
}

/** Un lien dans le texte, à l'encre et souligné. */
export const lien = (url, libelle) => `<a href="${echapper(url)}" class="op-encre" style="color:${C.encre};font-weight:500;text-decoration:underline;text-underline-offset:2px;white-space:nowrap;">${echapper(libelle)}</a>`;

/** Un fait à retenir, encadré d'un filet (une mise en garde, un rappel). */
export const encart = (html) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;"><tr>
<td class="op-encart op-texte" style="padding:14px 16px;border:1px solid ${C.filet};border-radius:10px;font-family:${POLICE};font-size:14px;line-height:1.55;color:${C.encreDouce};">${html}</td>
</tr></table>`;

/** Les paroles de quelqu'un d'autre (le message d'une collectivité), en retrait. */
export const citation = (html) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;"><tr>
<td class="op-citation op-texte" style="padding:2px 0 2px 16px;border-left:2px solid ${C.encre};font-family:${POLICE};font-size:15px;line-height:1.6;color:${C.encreDouce};">${html}</td>
</tr></table>`;

/**
 * Un relevé : une ligne par fait, le libellé à gauche, la valeur à droite.
 * `lignes` : [[libellé, valeur en HTML]]. `total` met la dernière en avant.
 */
export function releve(lignes, { total = false } = {}) {
  const rangs = lignes.map(([libelle, valeur], i) => {
    const fort = total && i === lignes.length - 1;
    const bord = i === 0 ? '' : `border-top:1px solid ${C.filet};`;
    return `<tr>
<td class="op-filet op-muet" style="${bord}padding:11px 12px 11px 0;font-family:${POLICE};font-size:14px;line-height:1.45;color:${C.encreMuette};vertical-align:top;">${echapper(libelle)}</td>
<td class="op-filet ${fort ? 'op-encre' : 'op-texte'}" align="right" style="${bord}padding:11px 0;font-family:${POLICE};font-size:${fort ? 16 : 14}px;line-height:1.45;font-weight:${fort ? 600 : 500};color:${fort ? C.encre : C.encreDouce};text-align:right;vertical-align:top;">${valeur}</td>
</tr>`;
  }).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 24px;">${rangs}</table>`;
}

/** Une liste à puces : `items`, du HTML déjà échappé. */
export const liste = (items) => `<ul class="op-texte" style="margin:0 0 16px;padding-left:20px;font-family:${POLICE};font-size:15px;line-height:1.6;color:${C.encreDouce};">${items.map((i) => `<li style="margin:0 0 4px;">${insecables(i)}</li>`).join('')}</ul>`;

/** Un code à recopier (une vérification d'adresse), en grand et espacé. */
export const code = (t) => `<p class="op-encre" style="margin:4px 0 20px;font-family:${POLICE};font-size:30px;line-height:1.2;font-weight:600;letter-spacing:0.18em;color:${C.encre};">${echapper(t)}</p>`;

/** Un intertitre dans le corps. */
export const intertitre = (t) => `<h2 class="op-encre" style="margin:32px 0 8px;font-family:${POLICE};font-size:16px;line-height:1.35;font-weight:600;color:${C.encre};">${echapper(t)}</h2>`;

/* ─── L'enveloppe ───────────────────────────────────────────────────────── */

/* Le thème sombre : chaque règle une fois, écrite pour les clients qui
   suivent `prefers-color-scheme` puis pour Outlook.com, qui marque le texte
   par [data-ogsc] et les fonds par [data-ogsb]. */
const REGLES_SOMBRES = [
  [['.op-fond'], `background:${S.fond}`],
  [['.op-carte'], `background:${S.carte};border-color:${S.filet}`],
  [['.op-bouton-fond'], `background:${S.bouton}`],
  [['.op-encre', '.op-encre a'], `color:${S.encre}`],
  [['.op-texte'], `color:${S.encreDouce}`],
  [['.op-muet', '.op-muet a'], `color:${S.encreMuette}`],
  [['.op-filet', '.op-encart'], `border-color:${S.filet}`],
  [['.op-citation'], `border-color:${S.encre}`],
  [['.op-bouton-lien'], `color:${S.boutonTexte}`],
  ...Object.entries(MODULES).map(([cle, m]) => [[`.op-mod-${cle}`], `color:${m.sombre}`]),
];

const regle = (selecteurs, decl, prefixe = '') => `${selecteurs.map((x) => prefixe + x).join(',')}{${decl.split(';').map((d) => `${d}!important`).join(';')}}`;

const feuille = () => {
  const sombre = REGLES_SOMBRES.map(([sel, decl]) => regle(sel, decl)).join('\n');
  const outlook = REGLES_SOMBRES.map(([sel, decl]) => regle(sel, decl, /background/.test(decl) ? '[data-ogsb] ' : '[data-ogsc] ')).join('\n');
  return `@font-face{font-family:'Geist';font-style:normal;font-weight:100 900;src:url(${SITE}/charte/geist-latin-wght-normal.woff2) format('woff2');}
:root{color-scheme:light dark;supported-color-schemes:light dark;}
body{margin:0;padding:0;-webkit-text-size-adjust:100%;}
a{text-decoration-skip-ink:auto;}
@media (max-width:620px){
.op-cadre{padding:20px 12px 32px!important}
.op-carte{padding:30px 22px 26px!important;border-radius:14px!important}
.op-titre{font-size:22px!important}
.op-bouton{width:100%!important}
.op-bouton-lien{display:block!important;text-align:center!important}
}
@media (prefers-color-scheme:dark){
${sombre}
}
${outlook}`;
};

/* En tête du message : la marque de la gamme, ou la collectivité au nom de
   qui part le message. Son logo est posé sur un fond blanc qui ne change pas
   avec le thème : un logo sombre reste lisible en sombre. */
function entete(site, expediteur) {
  if (expediteur?.logo) {
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="#ffffff" style="background:#ffffff;border:1px solid ${C.filet};border-radius:10px;padding:8px 12px;" class="op-filet"><img src="${echapper(expediteur.logo)}" height="40" alt="${echapper(expediteur.nom)}" style="display:block;height:40px;width:auto;max-width:240px;border:0;"></td>
</tr></table>`;
  }
  if (expediteur) {
    return `<p class="op-encre" style="margin:0;font-family:${POLICE};font-size:17px;font-weight:600;letter-spacing:-0.01em;color:${C.encre};">${echapper(expediteur.nom)}</p>`;
  }
  return `<a href="${site}" style="text-decoration:none;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="padding-right:10px;vertical-align:middle;"><img src="${SITE}/img/logos/marque.png" width="24" height="24" alt="" style="display:block;width:24px;height:24px;border:0;"></td>
<td class="op-encre" style="vertical-align:middle;font-family:${POLICE};font-size:17px;font-weight:600;letter-spacing:-0.01em;color:${C.encre};">Open Projets</td>
</tr></table>
</a>`;
}

/**
 * Le message entier.
 * @param {Object} o
 * @param {string} o.titre   - le titre du message, en tête de la carte (texte brut)
 * @param {string} o.corps   - le contenu, fait des blocs ci-dessus
 * @param {string} [o.apercu] - la phrase que la boîte de réception montre sous l'objet
 * @param {string} [o.module] - clé de MODULES : l'étiquette de couleur au-dessus du titre
 * @param {string} [o.etiquette] - le texte de cette étiquette, si ce n'est pas le nom du module
 * @param {string} [o.pied]  - pourquoi la personne reçoit ce message (texte brut)
 * @param {string} [o.produit] - clé de PRODUITS : le site et la phrase du pied
 * @param {{ nom: string, logo?: string }} [o.expediteur] - la collectivité au nom
 *   de qui part le message : son logo (adresse de l'image) ou son nom remplace la marque
 */
export function courriel({ titre, corps, apercu = '', module = null, etiquette = '', pied = '', produit = 'open-projets', expediteur = null }) {
  const mod = MODULES[module];
  const { site, accroche } = PRODUITS[produit];
  const marque = mod
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px;"><tr>
<td style="padding-right:8px;vertical-align:middle;"><img src="${SITE}/charte/modules/png/${module}.png" width="24" height="24" alt="" style="display:block;width:24px;height:24px;border:0;"></td>
<td class="op-mod-${module}" style="vertical-align:middle;font-family:${POLICE};font-size:13px;line-height:1.4;font-weight:600;color:${mod.clair};">${echapper(etiquette || mod.nom)}</td>
</tr></table>`
    : '';
  // L'aperçu, suivi d'espaces insécables : la boîte de réception n'y ajoute pas le début du corps
  const resume = apercu
    ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${C.fond};opacity:0;">${echapper(apercu)}${'&#8199;&#65279;&#847; '.repeat(40)}</div>`
    : '';
  return `<!doctype html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${echapper(titre)}</title>
<!--[if mso]><style>body,table,td,p,a,h1,h2{font-family:Arial,sans-serif!important}</style><![endif]-->
<style>
${feuille()}
</style>
</head>
<body class="op-fond" style="margin:0;padding:0;background:${C.fond};">
${resume}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="op-fond" bgcolor="${C.fond}" style="background:${C.fond};">
<tr><td align="center" class="op-cadre" style="padding:40px 16px 48px;">
<!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td style="padding:0 4px 20px;">
${entete(site, expediteur)}
</td></tr>
<tr><td class="op-carte" bgcolor="${C.carte}" style="background:${C.carte};border:1px solid ${C.filet};border-radius:16px;padding:40px 40px 32px;">
${marque}
<h1 class="op-titre op-encre" style="margin:0 0 20px;font-family:${POLICE};font-size:24px;line-height:1.25;font-weight:600;letter-spacing:-0.02em;color:${C.encre};">${echapper(titre)}</h1>
${corps}
</td></tr>
<tr><td style="padding:20px 4px 0;">
${pied ? `<p class="op-muet" style="margin:0 0 8px;font-family:${POLICE};font-size:12px;line-height:1.55;color:${C.encreMuette};">${insecables(echapper(pied))}</p>` : ''}
<p class="op-muet" style="margin:0;font-family:${POLICE};font-size:12px;line-height:1.55;color:${C.encreMuette};">${accroche} <a href="${site}" class="op-muet" style="color:${C.encreMuette};text-decoration:underline;">${site.replace('https://', '')}</a></p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}
