/* ============================================================================
   LES LIENS ET LES BLOCS D'UNE PAGE

   Ce qu'une page HTML relie (pages, PDF, plan du site) et les blocs de
   contenu qui composent l'index des pages de la mairie.
   ============================================================================ */

import { imagesDuHtml } from './images.mjs';
import { PDF_PAR_PAGE_MAX } from './reglages.mjs';
import { fetchCapped, isSafePublicUrl, UA } from './reseau.mjs';
import { inChunks, stripHtml } from './texte.mjs';

/* Profondeur de collecte sur le site de la mairie.
   La mesure d'origine (« passer de 5 a 24 pages ne rend zero projet de plus »)
   portait sur un crawl NON CLASSE, qui remoissonnait la navigation. Depuis que
   les liens sont tries par force de signal, les pages supplementaires sont des
   pages de fond, pas du menu.
   Le plafond est desormais large, parce que le vrai probleme mesure etait
   inverse : Bordeaux rendait 7 fiches et Montpellier 5, la ou une metropole a
   des dizaines d'operations. Le cout IA, lui, ne suit pas : le paquet envoye au
   modele reste borne par BUNDLE_MAX_CHARS, seule la duree reseau augmente. */
// Pages filles, tirees uniquement des sommaires de projets (voir le second
// niveau de crawl dans inspectMairieSite)
/* Vivier de liens. Trois metropoles mesurees - Bordeaux, Montpellier, Colmar -
   saturent les 250 liens des l'accueil, ce qui veut dire qu'on choisissait
   parmi une liste deja coupee. Elargir le vivier ne coute que de la memoire :
   le nombre de pages REELLEMENT ouvertes reste commande par MAIRIE_PAGES. */
const LIENS_PAGE_MAX = 400;
const LIENS_NAVIGATION_MAX = 900;

/* Les documents PDF d'une page, TOUS, avec leur intitule.
 *
 * Cette fonction ne juge rien : elle releve ce qui est la et le rend a l'appelant,
 * qui le soumet a la lecture de la page. C'est la seule maniere de trier des
 * documents : sur un site de mairie, « dossier », « projet », « reunion » ou
 * « orientation » designent le dossier d'inscription a la cantine, le projet
 * educatif, le compte rendu du conseil et le debat d'orientation budgetaire,
 * bien plus souvent qu'une operation d'amenagement. Un filtre de vocabulaire
 * retenait sept documents administratifs sur huit (mesure du 14/09/2026), et le
 * modele qui venait de lire la page, lui, ne les voyait jamais passer.
 *
 * Les seuls refus faits ici sont structurels : ce n'est pas une adresse, ce
 * n'est pas du web, ou c'est deja releve.
 */
export function collectPdfLinks(html, baseUrl, max = PDF_PAR_PAGE_MAX) {
  /* Le lien d'abord, son intitule ensuite, et jamais l'inverse : un bouton de
     telechargement enveloppe souvent son libelle dans une icone, un cartouche
     et le poids du fichier. Exiger la balise fermante dans la meme expression
     faisait rater le lien entier des que l'habillage depassait la fenetre -
     zero document releve sur les pages de projets de Saint-Nazaire, qui en
     portent pourtant cinq a sept. */
  const re = /<a\b[^>]*href=["']([^"'\s]+\.pdf(?:\?[^"']*)?)["'][^>]*>/gi;
  const out = [];
  let m;
  while ((m = re.exec(html)) !== null && out.length < max) {
    try {
      const abs = new URL(m[1], baseUrl);
      if (!/^https?:$/.test(abs.protocol)) continue;
      const url = abs.toString();
      const suite = html.slice(re.lastIndex, re.lastIndex + 2000);
      const fin = suite.indexOf('</a>');
      /* Une balise coupee par la fenetre laisserait son code dans l'intitule :
         « <path d="M369.9 97.9 286 14C277… » pour une icone de telechargement,
         relevee telle quelle sur les pages de projets de Saint-Nazaire. */
      const dedans = (fin >= 0 ? suite.slice(0, fin) : suite).replace(/<[^>]*$/, ' ');
      const label = stripHtml(dedans).slice(0, 90);
      /* Le meme fichier est souvent lie deux fois : une fois par un titre vide
         qui ne porte que l'ancre, une fois par le bloc de telechargement qui
         porte le vrai intitule. On garde l'intitule renseigne. */
      const deja = out.find((p) => p.url === url);
      if (deja) {
        if (!deja.label && label) deja.label = label;
        continue;
      }
      out.push({ url, label });
    } catch { /* lien invalide */ }
  }
  return out;
}

/* Page-tremplin d'une protection anti-robot.

   Quelques sites de communes ne servent pas leur contenu : ils renvoient une
   page minuscule qui deplace le navigateur par script vers une adresse a jeton,
   en posant un cookie, puis exigent ce cookie - renouvele a chaque saut - pour
   rendre la vraie page. Sans cookie : « 403 Attack detected ».

   On NE FRANCHIT PAS ce controle. Il faudrait reproduire le bocal a cookies
   d'un navigateur dans le seul but de passer un garde-barriere que la
   collectivite a delibarement installe, et son robots.txt - le seul endroit ou
   elle dirait ce qu'elle autorise - est lui-meme derriere ce garde-barriere.
   Mesure sur 160 communes (80 plus grandes, 80 moyennes) : 2 sites concernes.

   Ce qu'on fait, en revanche : le DIRE. Sans cela, la commune remonte une carte
   maigre et personne ne sait pourquoi. */
const TREMPLIN_RE = /(?:window\.)?location(?:\.href)?\s*=\s*['"][^'"]{1,300}['"]/i;

export function estPageTremplin(html) {
  const h = String(html || '');
  return h.length < 3000
    && TREMPLIN_RE.test(h)
    && !/<(article|main|nav|ul|section)\b/i.test(h);
}

// Detecte un texte qui est en fait du code : une page dont le corps utile n'a
// pas ete recupere (coquille JavaScript, script tronque). Le ratio de symboles
// de programmation est sans ambiguite face a de la prose francaise.
export function looksLikeCode(text) {
  const t = String(text || '').slice(0, 4000);
  if (t.length < 200) return false;
  if (/^\s*["']use strict["']/.test(t)) return true;
  const symbols = (t.match(/[{};=<>()]/g) || []).length;
  return symbols / t.length > 0.06;
}

// URLs d'images d'une page, pour l'index des pages de la mairie : le même
// relevé que celui des illustrations (voir imagesDuHtml).
export function extractImageUrls(html, baseUrl, cap = 16) {
  return imagesDuHtml(html, baseUrl).slice(0, cap).map((x) => x.url);
}

// Moissonne les images d'une page dans `out` (accumulé sur plusieurs pages) :
// les pages "grands projets" des mairies portent les vrais visuels des projets
export function collectImages(html, baseUrl, out, cap = 16) {
  for (const url of extractImageUrls(html, baseUrl, cap)) {
    if (out.length >= cap) break;
    if (!out.includes(url)) out.push(url);
  }
}

/* Collecte des pages du site de la mairie.
   Niveau 1 : les pages de l'accueil. Niveau 2 : les pages filles des sommaires.
   Dans les deux cas, c'est un appel IA qui choisit quoi ouvrir.

   AUCUN FILTRE PAR MOT-CLE ICI, ET IL NE FAUT PAS EN REINTRODUIRE.
   La selection reposait sur une liste de mots (« projet », « travaux »,
   « urbanisme »...), un bareme de points et une liste de penalites. Un
   vocabulaire fige ne peut pas predire ce que contient une page : la mairie de
   Conflans publiait « Les pistes de padel debarquent en ville », qui ne
   contient aucun de ces mots, et cette page portait la seule phrase donnant le
   lieu de l'operation (« au stade Claude-Fichot, derriere les courts de tennis
   couverts »). Elle etait ecartee trois fois : absente du motif d'entree,
   penalisee au bareme parce que son adresse contient « actualites », et
   rejetee par le filet de rattrapage qui reprenait la meme liste. Resultat :
   une punaise posee a un kilometre du vrai site.

   Chaque mot ajoute a une telle liste deplace le probleme sans le resoudre.
   Le choix des pages a ouvrir est donc rendu a un appel IA court. */
const LIEN_LABEL_MAX = 80;

/* Extrait les liens internes d'une page, sans aucun jugement sur leur contenu,
   en evitant les doublons avec ce qui est deja connu (`known`).

   Le libellé était borné à 120 caractères DANS LE MOTIF, ce qui ne tronquait
   pas le libellé : cela faisait échouer le motif entier dès qu'un lien
   contenait du balisage imbriqué (icône, span, image). Mesure sur le site de
   Bourgoin-Jallieu : 108 liens sur 169 étaient perdus, dont la rubrique
   « Les grands projets » qui regroupe TOUT le contenu utile de la commune.
   La borne est désormais large et la troncature se fait après coup.
   Les ancres sont acceptées et coupées : `page.html#section` désigne bien une
   page, et l'ancien motif rejetait toute adresse en contenant une. */
export function collectPageLinks(html, baseUrl, host, outLinks, known = []) {
  const aRe = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]{0,3000}?)<\/a>/gi;
  let m;
  while ((m = aRe.exec(html)) !== null && outLinks.length < LIENS_PAGE_MAX) {
    const href = m[1].split('#')[0];
    if (!href) continue;
    const label = stripHtml(m[2]).trim();
    // Un intitule vide ou d'un seul mot court est une fleche de pagination ou
    // un « lire la suite » : il ne designe rien pour qui doit choisir.
    if (label.length < 4) continue;
    try {
      const abs = new URL(href, baseUrl);
      if (abs.host !== host) continue;
      if (/\.(pdf|jpe?g|png|gif|zip|docx?|xlsx?)$/i.test(abs.pathname)) continue;
      abs.hash = '';
      const u = abs.toString();
      if (u === baseUrl) continue;
      if (outLinks.some((l) => l.url === u) || known.some((l) => l.url === u)) continue;
      outLinks.push({ url: u, label: label.slice(0, LIEN_LABEL_MAX) || abs.pathname });
    } catch { /* href invalide */ }
  }
}

/* ─── Retrait du gabarit du site (menus, bandeaux, pieds de page) ───────────

   `stripHtml` ne retire que <nav> et <footer>. Les CMS de mairie construisent
   massivement leurs menus en <div class="menu"> et <ul>, qui survivaient donc
   au nettoyage. Comme le texte est ensuite coupe aux PREMIERS caracteres,
   l'IA recevait surtout de la navigation. Mesure sur Bourgoin-Jallieu : les
   900 premiers caracteres de la page « Travaux » etaient integralement du menu,
   et la liste reelle des chantiers arrivait apres.

   Methode deterministe, sans dependance et sans appel IA : un enchainement de
   MOTS_GABARIT mots present sur la majorite des pages d'un meme site n'est pas
   du contenu, c'est le gabarit. Mesure sur ce meme site : la page « Travaux »
   passe de 5 159 caracteres de menu a 2 429 caracteres qui sont la vraie liste
   des chantiers avec leurs dates. */
// Sous ce nombre de pages, le calcul du gabarit n'a pas assez de matiere pour
// etre fiable : on ne retire rien plutot que de vider un corpus deja maigre.


/* Repartition de la place de lecture entre les pages.

   Chaque page etait coupee au meme nombre de caracteres, et ce nombre unique se
   trompait dans les deux sens. Mesure sur Lyon : quatre pages sur douze etaient
   amputees, dont une de 10 286 caracteres ramenee a 5 000, alors que le paquet
   envoye au modele n'etait rempli qu'a moitie. Mesure sur Ploudalmezeau : une
   seule page sur trente et une atteignait le plafond, la moyenne etant de
   2 192 caracteres. On coupait donc la matiere la ou il y en avait, et on
   reservait de la place la ou il n'y en avait pas.

   Deux passes, comme pour le paquet lui-meme : chacun sa part, puis le reliquat
   des pages courtes aux pages longues. L'ordre compte, il est celui du
   classement rendu par l'IA : si le reliquat vient a manquer, il doit manquer
   aux pages les moins prometteuses. */


/* Toutes les adresses internes d'une page, sans filtre de mot-cle.
   Sert a etablir la NAVIGATION du site depuis l'accueil : ce qui figure sur
   l'accueil est du menu, ce qui n'apparait que sur une page de sommaire est son
   contenu propre. */
export function collectAllInternalLinks(html, baseUrl, host, out) {
  const aRe = /<a[^>]+href=["']([^"']+)["']/gi;
  let m;
  while ((m = aRe.exec(html)) !== null && out.size < LIENS_NAVIGATION_MAX) {
    const href = m[1].split('#')[0];
    if (!href) continue;
    try {
      const abs = new URL(href, baseUrl);
      if (abs.host !== host) continue;
      abs.hash = '';
      out.add(abs.toString());
    } catch { /* href invalide */ }
  }
  return out;
}

/* Le SITEMAP du site, quand il existe.

   Amorcer le crawl sur l'accueil revient a ne voir que le present. Mesure sur
   Conflans : l'accueil expose 95 liens, aucun ne mene a l'article des pistes de
   padel, qui portait pourtant la seule phrase donnant le lieu de l'operation.
   L'article n'etait pas non plus sur les trois premieres pages du fil
   d'actualites, qui en liste dix par page. Il aurait fallu paginer a l'aveugle.
   Le sitemap du meme site rend 280 actualites et 90 pages en deux requetes, et
   l'article y figure avec sa date de derniere modification. */
const SITEMAP_CHEMINS = ['/sitemap.xml', '/sitemap_index.xml', '/sitemap-index.xml', '/wp-sitemap.xml'];
const SITEMAP_SOUS_MAX = 6;
export const SITEMAP_URLS_MAX = 400;
const SITEMAP_MAX_BYTES = 3000000;

/* Le sitemap n'est pas toujours a l'un des chemins d'usage : lyon.fr et
   brest.fr ne repondent sur aucun des quatre. La seule facon fiable de le
   trouver est de demander au site ou il se trouve, ce que robots.txt dit
   explicitement quand il existe. Les adresses d'un autre domaine sont ecartees :
   c'est une porte de sortie que la garde des adresses publiques ne verrait
   pas passer. */
async function cheminsDeSitemap(baseUrl) {
  const chemins = [];
  try {
    const r = await fetchCapped(new URL('/robots.txt', baseUrl).toString(), { headers: UA }, 8000, 200000);
    const hote = new URL(baseUrl).host;
    for (const ligne of String(r?.data || '').split('\n')) {
      const m = /^\s*sitemap\s*:\s*(\S+)/i.exec(ligne);
      if (!m) continue;
      try {
        const u = new URL(m[1], baseUrl);
        if (u.host === hote && isSafePublicUrl(u.toString())) chemins.push(u.toString());
      } catch { /* ligne illisible */ }
    }
  } catch { /* robots.txt absent : ce n'est pas une anomalie */ }
  return [...chemins, ...SITEMAP_CHEMINS.map((c) => new URL(c, baseUrl).toString())];
}

// Un 404 servi en HTML avec un code 200 entrerait sinon dans le lecteur de
// sitemap, qui n'y trouverait rien mais aurait consomme sa tentative.
const estDuXml = (s) => /^\s*(<\?xml|<urlset|<sitemapindex)/i.test(String(s || '').slice(0, 200));

// Entrees d'un sitemap ou d'un index de sitemaps : {url, lastmod}
function lireSitemap(xml) {
  const out = [];
  // Le decoupage par balise fermante evite qu'un <lastmod> soit rattache a
  // l'entree suivante, ce qu'un motif unique sur tout le document ferait.
  for (const bloc of String(xml || '').split(/<\/(?:url|sitemap)>/i)) {
    const loc = /<loc>\s*([^<\s]+)\s*<\/loc>/i.exec(bloc)?.[1];
    if (!loc) continue;
    out.push({
      url: loc.replace(/&amp;/g, '&'),
      lastmod: /<lastmod>\s*([^<\s]+)/i.exec(bloc)?.[1] || '',
    });
    if (out.length >= 3000) break;
  }
  return out;
}

const estUnSitemap = (u) => /\.xml(\?|$)/i.test(u);

export async function fetchSitemapUrls(baseUrl) {
  for (const chemin of await cheminsDeSitemap(baseUrl)) {
    let r;
    try {
      r = await fetchCapped(chemin, { headers: UA }, 12000, SITEMAP_MAX_BYTES);
    } catch { continue; }
    if (!r || !estDuXml(r.data)) continue;
    const entrees = lireSitemap(r.data);
    if (!entrees.length) continue;

    // Index de sitemaps : les entrees pointent vers d'autres fichiers .xml
    const sous = entrees.filter((e) => estUnSitemap(e.url)).slice(0, SITEMAP_SOUS_MAX);
    if (sous.length) {
      const lots = await inChunks(sous, 3, async (s) => {
        const rr = await fetchCapped(s.url, { headers: UA }, 12000, SITEMAP_MAX_BYTES);
        return rr ? lireSitemap(rr.data) : [];
      });
      const toutes = lots.flat().filter((e) => !estUnSitemap(e.url));
      if (toutes.length) return toutes;
    }
    const directes = entrees.filter((e) => !estUnSitemap(e.url));
    if (directes.length) return directes;
  }
  return [];
}

/* Selection de `max` entrees de sitemap reparties entre rubriques : une
   rubrique est le chemin de l'adresse sans son dernier segment. Chaque tour
   prend l'entree la plus recente de chaque rubrique encore pourvue, les
   rubriques les plus fraiches d'abord. Sous le plafond, tout est garde. */
export function repartirParRubrique(entrees, max) {
  const recentes = [...entrees].sort((a, b) => String(b.lastmod).localeCompare(String(a.lastmod)));
  if (recentes.length <= max) return recentes;
  const rubriques = new Map();
  for (const e of recentes) {
    let cle = '';
    try { cle = new URL(e.url).pathname.replace(/\/+$/, '').split('/').slice(0, -1).join('/'); } catch { /* adresse illisible */ }
    if (!rubriques.has(cle)) rubriques.set(cle, []);
    rubriques.get(cle).push(e);
  }
  const files = [...rubriques.values()];
  const out = [];
  for (let tour = 0; out.length < max; tour++) {
    let pris = false;
    for (const f of files) {
      if (tour < f.length) { out.push(f[tour]); pris = true; if (out.length >= max) break; }
    }
    if (!pris) break;
  }
  return out;
}

// Intitule lisible tire du dernier segment d'une adresse : le slug d'un CMS est
// une phrase (« les-pistes-de-padel-debarquent-en-ville »), pas un identifiant.
/* Un dernier segment fait seulement de chiffres est l'identifiant de la fiche,
   pas son nom : sur ville-noyal-chatillon.fr, chaque actualite finit par
   /12183/, et le tri des intitules recevait « 12183 » pour toute la rubrique.
   Le nom est alors le segment d'avant. */
export function libelleDuChemin(u) {
  try {
    const segs = new URL(u).pathname.split('/').filter(Boolean);
    while (segs.length > 1 && /^\d+$/.test(segs[segs.length - 1])) segs.pop();
    const seg = segs.pop() || '';
    return decodeURIComponent(seg).replace(/[-_]+/g, ' ').trim().slice(0, LIEN_LABEL_MAX);
  } catch { return ''; }
}

/* Choix des pages a ouvrir, confie a l'IA.

   Un appel court par niveau de crawl : la liste des liens (intitule + chemin),
   et l'IA rend les index a ouvrir, du plus prometteur au moins prometteur.
   Elle lit un intitule comme un humain le lit, ce qu'aucune liste de mots ne
   sait faire : « Les pistes de padel debarquent en ville » est evidemment une
   operation d'amenagement, « Inscriptions cantine » evidemment pas.


/* Decoupe une page en blocs {texte, images}. Un bloc = une operation sur une
   page qui en liste plusieurs. Deux decoupages complementaires : par titres de
   niveau 2 ou 3, et par conteneurs de carte les plus courants. Le but est
   qu'une vignette ne puisse etre proposee que pour le projet a cote duquel elle
   se trouve reellement. */
export function extractPageBlocks(html, baseUrl) {
  const blocs = [];
  const pousser = (fragment) => {
    if (!fragment || fragment.length < 120) return;
    const texte = stripHtml(fragment).slice(0, 700);
    if (texte.length < 40) return;
    const images = extractImageUrls(fragment, baseUrl, 3);
    if (images.length) blocs.push({ texte, images });
  };

  // Decoupage par titres : le texte qui suit un <h2>/<h3> decrit ce titre
  const parTitres = html.split(/(?=<h[23][\s>])/i);
  if (parTitres.length > 2) for (const f of parTitres.slice(1, 40)) pousser(f);

  // Decoupage par cartes : classes de conteneur les plus repandues
  const carteRe = /<(article|li|div)[^>]*class=["'][^"']*(card|item-wrap|page-item|teaser|vignette|tuile|actu|projet)[^"']*["'][\s\S]{200,6000}?<\/\1>/gi;
  let m;
  let n = 0;
  while ((m = carteRe.exec(html)) !== null && n < 40) { pousser(m[0]); n++; }

  return blocs.slice(0, 40);
}
