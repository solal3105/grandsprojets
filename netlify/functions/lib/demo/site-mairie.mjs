/* ============================================================================
   LE SITE DE LA MAIRIE

   La commune et son intercommunalité, l'adresse de leurs sites, puis ce que
   l'on tire de l'accueil de la mairie : ses pages, son plan du site, son
   logo et sa couleur.
   ============================================================================ */

import { slugify } from '../../../../admin-src/src/lib/securite.js';
import { adresseDeLaMairie, positionDeLAdresse, positionDeLaMairie } from '../../../lib/mairie.mjs';
import { normaliserUrl } from '../demo-exploration.mjs';
import {
  collectAllInternalLinks, collectImages, collectPageLinks, estPageTremplin, fetchSitemapUrls,
  libelleDuChemin, repartirParRubrique, SITEMAP_URLS_MAX,
} from './liens.mjs';
import { couleurUtilisable } from './logo.mjs';
import { PAGE_TEXT_BRUT_CHARS } from './reglages.mjs';
import { FETCH_TIMEOUT_MS, fetchCapped, fetchWithTimeout, isSafePublicUrl, lireJson, UA } from './reseau.mjs';
import { attributsDe, stripHtml, unaccentLower } from './texte.mjs';

/* Fenetre de lecture de l'accueil. A 500 Ko, on ne lisait que le cinquieme de
   l'accueil de lyon.fr, qui pese 2,45 Mo : les liens s'y trouvaient, on ne les
   voyait pas. Cette fenetre sert AUSSI a relever la navigation du site, qui est
   ce qui permet ensuite de distinguer le menu repete du contenu propre d'une
   page ; l'elargir profite donc deux fois. */
const ACCUEIL_MAX_BYTES = 2500000;

/* ─── Sources publiques ─── */

export async function resolveCommune(insee) {
  const r = await fetchWithTimeout(
    `https://geo.api.gouv.fr/communes/${encodeURIComponent(insee)}?fields=nom,code,population,centre,departement,contour,epci&geometry=contour`
  );
  if (!r.ok) return null;
  return lireJson(r);
}

/* ─── L'ETAGE INTERCOMMUNAL ───

   Les operations structurantes d'une petite commune - voirie metropolitaine,
   tram, logement social - vivent sur le site de son intercommunalite, pas sur
   le sien : mesure sur Quincieux, la Metropole de Lyon y investit douze
   millions pendant que quincieux.fr parle du parc de la mairie. On n'explore
   PAS ce site en entier, il peut etre enorme : on ne retient que les pages
   dont l'adresse ou l'intitule NOMME la commune, plus une poignee de rubriques
   d'amenagement ou la descente pourra la chercher. */
const EPCI_HUBS_MAX = 10;
const EPCI_CANDIDATES_MAX = 40;
const EPCI_HUB_RE = /amenag|projet|travaux|chantier|urbanis|grand-projet|quartier/i;

// Nom distinctif d'un EPCI pour l'annuaire : « CC du Pays d'Iroise » s'y
// appelle « Communaute de communes - Pays d'Iroise », on cherche la partie
// qui ne change pas.
export function nomDistinctifEpci(nom) {
  return String(nom || '')
    .replace(/^(CC|CA|CU|Communaut[eé] de communes|Communaut[eé] d'agglom[eé]ration|Communaut[eé] urbaine|M[eé]tropole)\s*(du|de la|de l'|des|de|d')?\s*/i, '')
    .trim();
}

async function findEpciSite(nomEpci) {
  try {
    const distinctif = nomDistinctifEpci(nomEpci) || nomEpci;
    const u = new URL('https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records');
    u.searchParams.set('where', `pivot like "epci" and nom like "${distinctif.replace(/"/g, '')}"`);
    u.searchParams.set('select', 'nom,site_internet');
    u.searchParams.set('limit', '1');
    const r = await fetchWithTimeout(u.toString(), {}, 7000);
    if (!r.ok) return null;
    const rec = (await lireJson(r))?.results?.[0];
    let sites = rec?.site_internet;
    if (typeof sites === 'string') { try { sites = JSON.parse(sites); } catch { return null; } }
    const site = (Array.isArray(sites) ? sites : [sites]).map((x) => x?.valeur).find((v) => v && isSafePublicUrl(v));
    return site || null;
  } catch { return null; }
}

/* Adresses candidates de l'etage intercommunal : la « recherche ciblee » se
   fait dans le plan du site, filtre par le nom de la commune. */
export async function amorcerEpci(nomEpci, communeNom) {
  const site = await findEpciSite(nomEpci);
  if (!site) return null;
  const home = await fetchCapped(site, { headers: UA }, FETCH_TIMEOUT_MS, ACCUEIL_MAX_BYTES);
  if (!home || estPageTremplin(home.data)) return null;
  const host = new URL(home.url).host;
  const slug = slugify(communeNom);
  const motCommune = unaccentLower(communeNom);

  const liens = [];
  collectPageLinks(home.data, home.url, host, liens);
  const sitemap = await fetchSitemapUrls(home.url);
  for (const e of sitemap.slice(0, 2000)) {
    liens.push({ url: e.url, label: libelleDuChemin(e.url) });
  }

  const nommees = [];
  const hubs = [];
  const vus = new Set();
  for (const l of liens) {
    const cle = normaliserUrl(l.url);
    if (vus.has(cle)) continue;
    vus.add(cle);
    const meule = unaccentLower(`${l.url} ${l.label}`);
    if (meule.includes(slug) || meule.includes(motCommune)) {
      if (nommees.length < EPCI_CANDIDATES_MAX) nommees.push(l);
    } else if (EPCI_HUB_RE.test(l.url) && hubs.length < EPCI_HUBS_MAX) {
      hubs.push(l);
    }
  }
  console.log(`[demo-generate] intercommunalite ${host} : ${nommees.length} page(s) nommant ${communeNom}, ${hubs.length} rubrique(s) d'amenagement`);
  return { nom: nomEpci, host, accueilTexte: stripHtml(home.data).slice(0, PAGE_TEXT_BRUT_CHARS), candidates: [...nommees, ...hubs] };
}

/* Site ET position de la mairie, en une seule interrogation de l'annuaire.
   La position cadre la carte publiee : le centre GEOMETRIQUE de la commune
   tombe regulierement dans un champ ou une foret. L'ecran de generation lit
   la meme fiche de son cote, des le choix de la commune, pour y poser la
   plongee. */
export async function findMairie(insee, bbox = null) {
  const vide = { site: null, position: null };
  try {
    const r = await fetchWithTimeout(adresseDeLaMairie(insee, ['adresse', 'site_internet']));
    if (!r.ok) return vide;
    const data = await lireJson(r);
    const records = data.results || [];
    /* La position est prise sur la PREMIERE fiche qui en porte une ET qui tombe
       dans la commune, meme si c'est une autre que celle qui porte le site
       internet (regle de lib/mairie.mjs, la meme que celle de l'ecran). Mieux
       vaut aucun ancrage, la carte publiee s'ouvre alors sur le centre
       communal, qu'une carte ouverte a 300 km. */
    const position = positionDeLaMairie(records, bbox);
    const ecartee = position ? null : records.map(positionDeLAdresse).find(Boolean);
    if (ecartee) {
      console.warn(`[demo-generate] annuaire ${insee} : position hors commune ecartee (${ecartee.lat}, ${ecartee.lng}) pour « ${ecartee.libelle} »`);
    }
    for (const rec of records) {
      const raw = rec.site_internet;
      if (!raw) continue;
      let site = null;
      try {
        const parsed = JSON.parse(raw);
        site = Array.isArray(parsed) ? parsed[0]?.valeur : parsed?.valeur;
      } catch {
        if (typeof raw === 'string' && raw.includes('.')) site = raw;
      }
      if (site) return { site: site.startsWith('http') ? site : `https://${site}`, position };
    }
    return { site: null, position };
  } catch {
    return vide; // annuaire indisponible : etape sautee
  }
}

/* Vrai logo de la commune, plutot qu'une favicon.
   Une apple-touch-icon est carree, basse definition et souvent reduite a un
   monogramme. Mesure sur trois sites : les logos se trouvent entre 6 et 40 Ko
   dans le HTML, alors que la recherche etait bornee aux 6 000 premiers
   caracteres et ne trouvait donc JAMAIS rien. On elargit la fenetre et on
   classe les candidats, car un meme site expose souvent plusieurs variantes
   dont une version blanche destinee aux fonds sombres, inutilisable ici. */
const LOGO_MAUVAISE_VARIANTE = /blanc|white|negatif|negative|inverse|dark|footer|mono|print/i;
// Logos de labels, de partenaires et de publications municipales : ils portent
// le mot « logo » mais ne sont pas l'identite de la commune (releve : « Ville
// Active et Sportive » sur Tassin, le magazine « Vannes & vous » sur Vannes).
const LOGO_PARASITE = /thumbnail|vignette|csm_|label|partenaire|sponsor|certifi|magazine|journal|active|sportive|fleuri|handicap|qualite|charte|prix|trophee/i;

export function findSiteLogo(html, baseUrl) {
  /* La fenetre de lecture commence au CORPS de la page, pas a son premier
     caractere. Un site qui ecrit ses feuilles de style dans l'en-tete
     (releve sur Vénissieux : 110 Ko avant le <body>) repoussait son logo hors
     des 60 Ko lus, et la recherche ne rendait rien : l'espace recevait alors
     l'icone de repli, en l'occurrence l'image generique d'un module
     WordPress. La position, qui sert au classement, se compte du meme point. */
  const debut = Math.max(0, html.search(/<body\b/i));
  const zone = html.slice(debut, debut + 60000);
  const hits = [];
  for (const tag of zone.match(/<img[^>]+>/gi) || []) {
    // La position prime : le logo d'identite est dans l'en-tete, les logos de
    // labels et de partenaires arrivent plus bas dans la page.
    const at = zone.indexOf(tag);
    const attributs = attributsDe(tag);
    const alt = attributs.alt || '';
    const cls = attributs.class || '';
    // srcset : on prend la plus grande definition proposee
    const srcset = attributs.srcset || '';
    const fromSet = srcset
      ? srcset.split(',').map((s) => s.trim().split(/\s+/)).sort((a, b) => (parseInt(b[1], 10) || 0) - (parseInt(a[1], 10) || 0))[0]?.[0]
      : null;
    const src = fromSet || attributs['data-src'] || attributs.src;
    if (!src || /^data:/i.test(src)) continue;
    /* Le mot « logo » est souvent porté par le lien ou le bloc qui ENTOURE
       l'image (« <a class="logo"><img src="marque.png"> »), pas par l'image
       elle-même : relevé sur Rennes, dont l'image ne dit que le nom de la
       ville. On lit donc aussi la balise ouvrante qui précède immédiatement. */
    const avant = zone.slice(Math.max(0, at - 400), at);
    const parent = /<(?:a|div|span|picture|figure)\b[^>]*(?:class|id|aria-label|title)\s*=\s*(?:["'][^"']*(?:logo|blason|armoirie)[^"']*["']|[^\s>"']*(?:logo|blason|armoirie)[^\s>"']*)[^>]*>\s*(?:<(?:source|span|div|picture)\b[^>]*>\s*)*$/i.test(avant) ? ' logo' : '';
    const hay = `${src} ${alt} ${cls}${parent}`;
    if (!/logo|blason|armoirie/i.test(hay)) continue;

    const w = parseInt(attributs.width || '0', 10);
    const h = parseInt(attributs.height || '0', 10);
    let score = 100;
    // Decroissance douce avec la position : elle doit departager deux logos
    // credibles, pas eliminer un logo legitime place tard dans le HTML (mesure :
    // celui d'Oyonnax se trouve a 35 Ko et une penalite trop raide l'ecartait)
    score -= Math.min(at / 1500, 60);
    if (LOGO_PARASITE.test(hay)) score -= 90;
    // Variante blanche : destinee aux fonds sombres, elle serait invisible sur
    // l'interface. Penalite forte pour qu'elle ne gagne jamais contre une
    // version couleur, et qu'a defaut on repasse sur l'icone du site.
    if (LOGO_MAUVAISE_VARIANTE.test(hay)) score -= 120;
    if (/small|mini|mobile|icon/i.test(hay)) score -= 30;
    // Un logo utilisable fait au moins ~100 px de large
    score += Math.min(w, 400) / 4;
    if (w && w < 60) score -= 40;
    if (h && w && w / h > 6) score -= 20; // banniere etiree, pas un logo
    hits.push({ src, score });
  }
  /* Le scoring texte ne TRANCHE plus, il PRESELECTIONNE : il rend les meilleurs
     candidats, et c'est un appel de vision qui choisit ensuite. Une liste de
     mots relevés commune par commune (« active », « sportive », « magazine »)
     ne peut structurellement pas voir qu'un logo est en version blanche, donc
     invisible sur l'interface, ni qu'un fichier nommé « logo-ville-durable.png »
     est le logo d'un label et pas celui de la commune. Un modèle qui REGARDE
     l'image le voit. Le scoring reste indispensable en repli, car la vision
     rejette les .svg, très fréquents sur les sites de mairie. */
  hits.sort((a, b) => b.score - a.score);
  const retenus = [];
  for (const hit of hits) {
    if (hit.score < 40 || retenus.length >= 4) break;
    try {
      const abs = new URL(hit.src, baseUrl).toString();
      if (!retenus.includes(abs)) retenus.push(abs);
    } catch { /* url invalide */ }
  }
  return retenus;
}

const siteVierge = () => ({ pages: [], logoUrl: null, themeColor: null, host: null, urls: [], pdfs: [], images: [], candidates: [], accueilTexte: '', bloque: false, tronque: false, octets: 0 });

export async function inspectMairieSite(siteUrl, communeNom, echeance = Infinity) {
  const out = siteVierge();
  const home = await fetchCapped(siteUrl, { headers: UA }, FETCH_TIMEOUT_MS, ACCUEIL_MAX_BYTES);
  /* Un accueil qui ne repond pas etait rendu comme un site vide : aucune
     candidate, aucun message, et la carte sortait avec ce que la presse avait
     donne. C'est ce qu'a vecu Noyal-Chatillon-sur-Seiche le 10/11/2026 : la
     relance n'a pas pu lire le site et a publie une carte d'un seul projet sans
     le signaler. Le site injoignable est desormais signale comme un site
     bloque, et compte comme tel dans le journal. */
  if (!home) {
    try { out.host = new URL(siteUrl).host; } catch { /* adresse illisible */ }
    out.bloque = true;
    out.injoignable = true;
    console.warn(`[demo-generate] ${out.host} : le site de la commune ne repond pas, site ignore`);
    return out;
  }
  /* Le site renvoie une page-tremplin au lieu de son contenu : inutile
     d'insister, mais il faut le dire. Sans ce constat explicite, la commune
     rendait une carte maigre et rien n'indiquait que sa source principale
     n'avait jamais ete lisible. */
  if (estPageTremplin(home.data)) {
    out.host = new URL(home.url).host;
    out.bloque = true;
    console.warn(`[demo-generate] ${out.host} : lecture automatique bloquee (page-tremplin anti-robot), site de la commune ignore`);
    return out;
  }
  const finalUrl = new URL(home.url);
  out.host = finalUrl.host;
  out.urls.push(home.url);
  const html = home.data;
  // Texte complet ici aussi : le retrait du gabarit, en fin de collecte, a
  // besoin de l'accueil pour reconnaitre le menu commun a tout le site.
  /* Le texte de l'accueil sert de REFERENCE pour reconnaitre le gabarit du
     site : il porte le menu, le pied de page et le bandeau de cookies,
     c'est-a-dire tout ce qui se repete de page en page. */
  out.accueilTexte = stripHtml(html).slice(0, PAGE_TEXT_BRUT_CHARS);
  /* Aucun document releve ici : l'accueil est visite AVANT que la lecture des
     pages ne commence, donc personne ne pourrait juger de leur pertinence. Ils
     reviendront d'eux-memes avec la page qui les presente, jugee par la
     lecture, et un accueil de mairie ne publie de toute facon pas un dossier de
     concertation sans page dediee derriere. */
  collectImages(html, home.url, out.images);

  const color = /<meta[^>]+name=["']theme-color["'][^>]+content=["'](#[0-9a-fA-F]{3,8})["']/.exec(html)
    || /<meta[^>]+content=["'](#[0-9a-fA-F]{3,8})["'][^>]+name=["']theme-color["']/.exec(html);
  if (color) out.themeColor = couleurUtilisable(color[1]);

  const iconCandidates = [];
  const linkRe = /<link[^>]+rel=["']([^"']*)["'][^>]*>/gi;
  let m;
  while ((m = linkRe.exec(html)) !== null) {
    const rel = m[1].toLowerCase();
    if (!/icon/.test(rel)) continue;
    const href = /href=["']([^"']+)["']/.exec(m[0])?.[1];
    if (!href) continue;
    // La DEFINITION prime, pas le type de balise : privilegier systematiquement
    // apple-touch-icon faisait preferer un 120x120 a un android-chrome 512x512
    // declare juste a cote (releve sur Vannes). A defaut d'attribut sizes, la
    // definition se lit souvent dans le nom du fichier (…-512x512.png).
    const declared = parseInt(/sizes=["'](\d+)/.exec(m[0])?.[1] || '0', 10);
    const fromName = parseInt(/(\d{2,4})x\1|[-_](\d{2,4})\.(png|webp|jpg)/i.exec(href)?.[1]
      || /[-_](\d{2,4})\.(png|webp|jpg)/i.exec(href)?.[1] || '0', 10);
    const size = declared || fromName || (rel.includes('apple-touch') ? 180 : 32);
    iconCandidates.push({ href, score: size });
  }
  iconCandidates.sort((a, b) => b.score - a.score);

  const logoCandidats = findSiteLogo(html, finalUrl);
  const icone = new URL(iconCandidates[0]?.href || '/favicon.ico', finalUrl).toString();
  /* L'icône du site est tenue À PART : c'est le dernier recours de
     l'installation quand aucun logo n'a pu être téléchargé, jamais un
     candidat. Mêlée aux candidats, elle était la seule image que le juge
     visuel savait regarder quand le vrai logo est un .svg (le cas le plus
     fréquent sur les sites de mairie) : il la désignait, elle passait en tête,
     et le logo trouvé n'était jamais essayé. Relevé en base : 53 espaces sur
     78 portaient l'icône de l'onglet à la place du logo. */
  out.logoCandidats = logoCandidats.filter((u) => u !== icone);
  out.iconeUrl = icone;
  /* Les icones declarees passent AUSSI devant le juge visuel, apres les
     candidats logo. Installee sans jamais avoir ete regardee, l'icone la plus
     grande etait sur Vénissieux l'image generique d'un module WordPress
     (« DEFAULT APP », 512 px, la plus grande de toutes), alors que le vrai
     monogramme de la commune, declare en 192 px, attendait juste a cote. */
  out.iconeCandidats = [];
  for (const c of iconCandidates) {
    try {
      const abs = new URL(c.href, finalUrl).toString();
      if (!out.iconeCandidats.includes(abs)) out.iconeCandidats.push(abs);
    } catch { /* url invalide */ }
    if (out.iconeCandidats.length >= 3) break;
  }
  out.logoUrl = out.logoCandidats[0] || icone;
  // Le finding logo est émis par coreSources, une fois que la vision a tranché
  // entre les candidats et donné la couleur de la commune

  /* La NAVIGATION du site, relevee sur l'accueil : toutes ses adresses
     internes, sans filtre. Elle sert ensuite a distinguer, sur une page de
     sommaire, ses entrees propres du menu qu'elle repete. */
  const navigation = collectAllInternalLinks(html, finalUrl, finalUrl.host, new Set());

  /* Niveau 1 : les liens de l'accueil COMPLETES PAR LE SITEMAP sont proposes a
     l'IA, qui choisit lesquels ouvrir. L'accueil apporte les intitules rediges,
     le sitemap apporte tout ce que l'accueil ne montre plus. Aucun tri prealable
     par vocabulaire. */
  const links = [];
  collectPageLinks(html, finalUrl, finalUrl.host, links);
  const depuisAccueil = links.length;

  /* Le sitemap n'est un gain que s'il reste du temps pour ouvrir ce qu'il
     revele : sans budget, il ne ferait qu'allonger la liste de candidats d'un
     tri IA qu'on ne pourra pas honorer. */
  const sitemap = Date.now() >= echeance ? [] : await fetchSitemapUrls(home.url);
  if (sitemap.length) {
    const connus = new Set(links.map((l) => l.url));
    const duSitemap = sitemap
      .filter((e) => {
        try {
          const p = new URL(e.url);
          return p.host === finalUrl.host
            && !connus.has(e.url)
            && !/\.(pdf|jpe?g|png|gif|zip|docx?|xlsx?)$/i.test(p.pathname)
            && p.pathname !== '/';
        } catch { return false; }
      })
    /* Au-dela du plafond, on ne garde plus simplement les plus recentes :
       un site regenere son annuaire chaque nuit, et ses fiches occupaient
       alors tout le plafond. Mesure sur saintgenislaval.fr : 2 235 adresses,
       les 400 plus recentes etaient l'annuaire des entreprises et des
       associations (toutes datees du jour), et aucune des six pages de la
       rubrique « projets en cours » n'etait ouverte. Les places sont donc
       reparties entre RUBRIQUES (le dossier de l'adresse), a tour de role, la
       plus recente d'abord dans chaque rubrique. C'est structurel : aucun mot
       n'y est juge, une petite rubrique passe simplement avant la centieme
       fiche d'une grande. */
    links.push(...repartirParRubrique(duSitemap, SITEMAP_URLS_MAX)
      .map((e) => ({ url: e.url, label: libelleDuChemin(e.url) })));
  }
  console.log(`[demo-generate] candidats : ${depuisAccueil} de l'accueil + ${links.length - depuisAccueil} du sitemap`);

  /* Un accueil qui ne mène à aucune page, sans plan du site lisible, n'est
     pas un site vide : c'est un site qu'un robot ne lit pas. Neuville-sur-Saône
     sert à tout ce qui n'est pas un navigateur une page « Verification » de
     5 Ko, sans aucun lien, au lieu de son accueil et de son plan du site ; un
     site qui n'écrit ses liens qu'en JavaScript donne le même accueil muet. Le
     constat est structurel, il ne dépend d'aucun mot de la page. Sans lui, la
     génération lisait 0 page, prenait l'icône du défi pour le logo et annonçait
     un site « épuisé ». */
  if (!links.length) {
    console.warn(`[demo-generate] ${out.host} : accueil sans aucun lien ni plan du site lisible, site de la commune ignore`);
    return { ...siteVierge(), host: out.host, bloque: true };
  }

  /* AMORCAGE de l'exploration.

     Cette fonction ne telecharge plus aucune page de contenu : elle prepare la
     liste des candidates, et c'est l'exploration qui les ouvrira une par une en
     decidant au fur et a mesure ou descendre. Le crawl a deux niveaux qui vivait
     ici a disparu avec son plafond de pages : on ne decide plus a l'avance
     combien lire, on s'arrete quand plus rien de neuf ne remonte.

     Les intitules restent la seule matiere pour amorcer, ce qui est correct :
     juger un lien sur son intitule est exactement ce qu'un humain fait devant un
     sommaire. La difference est qu'on ne joue plus toute la collecte sur ce
     jugement, puisque la lecture de chaque page le corrige aussitot. */
  out.candidates = links;
  out.navigation = [...navigation];
  console.log(`[demo-generate] amorcage ${out.host} : ${links.length} candidate(s)`);
  return out;
}
