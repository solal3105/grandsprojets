/* ============================================================================
   LA PRESSE LOCALE ET LES MARCHÉS PUBLICS

   Les actualités récentes de la commune et les avis du BOAMP qui la
   concernent, triés pour ne garder que ce qui annonce un projet.
   ============================================================================ */

import { openAIStructured } from './openai.mjs';
import { fetchWithTimeout, lireJson } from './reseau.mjs';
import { hostOf, unaccentLower } from './texte.mjs';

// Presse locale : plafond global, quota par requete, age maximal, et nombre de
// titres annonces a l'ecran pendant la collecte.
const NEWS_MAX = 22;
const NEWS_PAR_REQUETE = 8;
const NEWS_AGE_MAX_MS = 3 * 365 * 24 * 3600 * 1000;
const NEWS_ANNONCES = 13;

export async function fetchLocalNews(communeNom, departement, onFinding) {
  const queries = [
    `"${communeNom}" (projet OR aménagement OR rénovation OR réhabilitation)`,
    `"${communeNom}" (travaux OR chantier OR construction) ${departement || ''}`,
    `"${communeNom}" (ZAC OR écoquartier OR équipement OR médiathèque OR gymnase OR école OR crèche OR requalification)`,
  ];
  const items = [];
  const seen = new Set();
  for (const q of queries) {
    try {
      const u = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=fr&gl=FR&ceid=FR:fr`;
      const r = await fetchWithTimeout(u);
      if (!r.ok) continue;
      const xml = await r.text();
      const itemRe = /<item>([\s\S]*?)<\/item>/g;
      let m;
      /* Quota PAR REQUETE. Le compteur etait global : sur une metropole, la
         premiere requete remplissait a elle seule les 22 places, et les deux
         autres etaient telechargees puis jetees. La troisieme est pourtant la
         plus specifiquement urbaine, elle cite les ZAC, les mediatheques et les
         ecoquartiers. Sur une petite commune, ou chaque requete rend moins que
         son quota, le comportement ne change pas. */
      let pourCetteRequete = 0;
      while ((m = itemRe.exec(xml)) !== null && items.length < NEWS_MAX && pourCetteRequete < NEWS_PAR_REQUETE) {
        const block = m[1];
        const title = /<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/.exec(block)?.[1]?.trim();
        const link = /<link>([\s\S]*?)<\/link>/.exec(block)?.[1]?.trim();
        const pubDate = /<pubDate>([\s\S]*?)<\/pubDate>/.exec(block)?.[1]?.trim();
        /* La balise <source> porte le NOM du media dans son contenu et son
           adresse dans son attribut `url`. Seul le nom etait lu, si bien que
           l'ecran annoncait « news.google.com » comme media a chaque fois. */
        const src = /<source([^>]*)>([\s\S]*?)<\/source>/.exec(block);
        const source = src?.[2]?.trim() || '';
        const sourceUrl = /url=["']([^"']+)["']/.exec(src?.[1] || '')?.[1] || '';
        if (!title || !link || seen.has(title)) continue;
        if (pubDate && Date.now() - new Date(pubDate).getTime() > NEWS_AGE_MAX_MS) continue;
        seen.add(title);
        pourCetteRequete++;
        items.push({
          title,
          link,
          date: pubDate ? new Date(pubDate).toLocaleDateString('fr-FR') : '',
          source,
          sourceUrl,
        });
      }
    } catch { /* flux indisponible */ }
  }

  /* On ne telecharge PAS le corps des articles.

     Le lien d'un item Google News est une redirection encodee qui ne mene plus
     au media : mesure refaite le 24 aout 2026, les articles rendent 200 OK et
     580 Ko d'une coquille JavaScript, zero caractere d'article. Les recuperer
     supposerait de passer par un mecanisme interne non documente de Google,
     dont le flux restreint par ailleurs l'usage : c'est un choix qui ne se
     tranche pas dans le code.

     Restent les TITRES, souvent explicites (« Ce que l'on sait de la renovation
     du groupe scolaire Paul Bert »). Ils ne peuvent pas FONDER une fiche, qui
     exige une citation mot pour mot, une description factuelle et un lieu
     geocodable ; mesure sur Lyon, 22 titres ont produit zero projet. Ils
     corroborent en revanche utilement ce que la mairie annonce, et c'est a ce
     titre seul qu'ils entrent dans le corpus. Le CORPS des articles, lui,
     arrive par un autre chemin : l'etage presse (moissonnerLaPresse), qui
     obtient les adresses reelles via la recherche web d'OpenAI et lit chaque
     article un par un. */
  for (const item of items.slice(0, NEWS_ANNONCES)) {
    /* `annonce` et non `article` : ces titres sont des signaux vus dans les
       flux, pas des articles LUS. Le compteur d'articles lus appartient a
       l'etage presse, qui ouvre reellement les pages. */
    onFinding?.({ kind: 'annonce', title: item.title.replace(/ - [^-]+$/, ''), domain: item.source || hostOf(item.sourceUrl || item.link), date: item.date });
  }
  return items;
}

// Marches qui n'ont aucune traduction physique sur une carte : les ecarter a la
// source ameliore la pertinence ET evite de payer des tokens pour du bruit
// (releve sur Tassin : fournitures scolaires, nettoyage des batiments).
// Le champ type_marche=TRAVAUX ecarte deja fournitures et services par
// construction. Il reste l'entretien courant, qui est un marche de travaux mais
// pas un projet : rien a montrer sur une carte.
const BOAMP_NOT_A_PROJECT = /entretien (et |courant|des|du )|r[eé]parations? courante|maintenance|v[eé]rification p[eé]riodique|contr[oô]le r[eé]glementaire|balayage|fauchage|d[eé]neigement|curage/i;

// Un marche de SERVICES peut annoncer un projet a son stade le plus neuf :
// concours d'architecte, mission OPC, etude de faisabilite. Les ecarter parce
// qu'ils ne sont pas classes TRAVAUX rendait invisibles les operations les plus
// recentes de la commune (mesure sur Tassin : le batiment du Sauze et le depot
// de Montcelard, tous deux de juin 2026, disparaissaient).
const BOAMP_SERVICE_DE_PROJET = /ma[iî]trise d['’ ]?o?euvre|\bmoe\b|concours|\bopc\b|ordonnancement|[ée]tude de faisabilit|programmation urbaine|assistance [àa] ma[iî]trise d['’ ]?ouvrage|\bamo\b/i;

// Au-dela, un avis ne renseigne plus l'etat du chantier : il devient archive.
const BOAMP_MAX_AGE_MONTHS = 36;
const BOAMP_MAX_ROWS = 45;

/* Le BOAMP ne se resume pas a un intitule : le champ `donnees` porte l'avis
   complet. Trois formats coexistent selon l'anciennete (eForms europeen,
   FNSimple francais, schema legacy), d'ou la recherche par motif de cle plutot
   que par chemin fixe. Mesure sur Tassin : 17 avis sur 20 exposent une vraie
   description, et 12 sur 20 une ADRESSE POSTALE de lieu d'execution.
   C'est simultanement la matiere qui manquait aux articles et l'adresse qui
   manquait au geocodage. */
const BOAMP_DESC_RE = /natureMarche\.description|ProcurementProject\.cbc:Description|OBJET_COMPLET|objetComplet/i;
const BOAMP_LIEU_RE = /lieuExecution|lieuExecutionLivraison|RealizedLocation/i;
const BOAMP_LOT_RE = /lots\.lot\.\d+\.intitule|ProcurementProjectLot\.\d+\..*cbc:Name/i;

// Les valeurs arrivent doublement echappees (&amp;lt;br/&amp;gt;)
export function unescapeBoamp(s) {
  return String(s || '')
    .replace(/&amp;lt;|&lt;/g, '<')
    .replace(/&amp;gt;|&gt;/g, '>')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function boampDetails(donnees) {
  let blob = donnees;
  if (typeof blob === 'string') { try { blob = JSON.parse(blob); } catch { return {}; } }
  if (!blob || typeof blob !== 'object') return {};
  const desc = new Set(); const lieux = new Set(); const lots = new Set();
  const walk = (x, path = '', depth = 0) => {
    if (depth > 12 || !x || typeof x !== 'object') return;
    for (const [k, v] of Object.entries(x)) {
      const key = path ? `${path}.${k}` : k;
      if (typeof v === 'string') {
        if (BOAMP_DESC_RE.test(key) && v.length > 40) desc.add(unescapeBoamp(v));
        else if (BOAMP_LIEU_RE.test(key) && v.length > 5) lieux.add(unescapeBoamp(v));
        else if (BOAMP_LOT_RE.test(key) && v.length > 5) lots.add(unescapeBoamp(v));
      } else if (v && typeof v === 'object') walk(v, key, depth + 1);
    }
  };
  walk(blob);
  // Le lieu le plus long est le plus complet (numero + rue + code postal)
  const lieu = [...lieux].filter((l) => !/^country$/i.test(l)).sort((a, b) => b.length - a.length)[0] || '';
  return {
    description: [...desc].sort((a, b) => b.length - a.length)[0]?.slice(0, 700) || '',
    lieu: lieu.slice(0, 160),
    lots: [...lots].slice(0, 6),
  };
}

/* Le SIREN d'une commune se lit dans son code INSEE : « 21 », puis six
   chiffres, le département (« 20 » pour la Corse, trois chiffres outre-mer)
   suivi du numéro de la commune complété de zéros, puis une clé. Neuville-sur-
   Saône (69143) est 216901439, Ajaccio (2A004) 212000046, Saint-Denis de La
   Réunion (97411) 219740115. Les huit premiers chiffres suffisent à
   reconnaître la commune parmi les acheteurs. */
export function prefixeSirenCommune(insee) {
  const code = String(insee || '').toUpperCase();
  if (!/^(?:\d{2}|2[AB])\d{3}$/.test(code)) return null;
  const departement = /^9[78]/.test(code) ? code.slice(0, 3) : (/^2[AB]/.test(code) ? '20' : code.slice(0, 2));
  const numero = code.slice(/^9[78]/.test(code) ? 3 : 2);
  return `21${departement}${numero.padStart(6 - departement.length, '0')}`;
}

/* L'avis a-t-il été passé par la commune elle-même ? Son SIRET (quatorze
   chiffres) figure dans l'avis complet, sous un nom de champ qui change avec le
   format : on cherche le nombre, pas le champ. */
export function avisDeLaCommune(donnees, prefixeSiren) {
  if (!prefixeSiren) return false;
  const texte = typeof donnees === 'string' ? donnees : JSON.stringify(donnees || '');
  return (texte.match(/\b\d{14}\b/g) || []).some((siret) => siret.startsWith(prefixeSiren));
}

export async function fetchBoamp(communeNom, departementCode, onFinding, insee = null) {
  try {
    // Fenetre de recence : sans elle, limit=40 remontait jusqu'en 2018 et des
    // marches de 2020 s'affichaient « En cours » sur la carte. Un avis de plus
    // de 3 ans ne dit plus rien de l'etat actuel du chantier.
    const cutoff = new Date(Date.now() - BOAMP_MAX_AGE_MONTHS * 30.44 * 24 * 3600 * 1000)
      .toISOString().slice(0, 10);
    // Pas de filtre type_marche cote API : il est applique en JS pour pouvoir
    // rattraper les marches de SERVICES qui annoncent un projet a son stade le
    // plus neuf (concours de maitrise d'oeuvre, mission OPC, etude). Les filtrer
    // en amont rendait invisibles les operations les PLUS recentes.
    // Filtre departemental indispensable : le nom d'une commune est parfois un
    // nom commun. « Vannes » remontait des marches de vannes de vidange du Var
    // et du Gard, 13 avis hors sujet sur 25. Le departement les ecarte tous.
    const dep = /^[0-9AB]{2,3}$/i.test(String(departementCode || '')) ? String(departementCode) : null;
    // Le BOAMP stocke « 1 » là où l'API géo dit « 01 » : sans les deux formes,
    // le filtre ne rendait AUCUN avis pour les départements 01 à 09 (mesuré sur
    // Oyonnax : 29 avis réels devenus 0).
    const depVariantes = dep ? [...new Set([dep, dep.replace(/^0+/, '')])].filter(Boolean) : [];
    const nom = communeNom.replace(/"/g, '');
    const avis = async (champ, limite = 60) => {
      const url = new URL('https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records');
      url.searchParams.set('where', [
        `search(${champ}, "${nom}")`,
        depVariantes.length ? `(${depVariantes.map((d) => `code_departement like "${d}"`).join(' or ')})` : '',
        `dateparution > date'${cutoff}'`,
      ].filter(Boolean).join(' and '));
      url.searchParams.set('order_by', 'dateparution desc');
      url.searchParams.set('limit', String(limite));
      url.searchParams.set('select', 'idweb,objet,dateparution,url_avis,nature_libelle,nomacheteur,descripteur_libelle,type_marche,donnees');
      const r = await fetchWithTimeout(url.toString(), {}, 15000);
      return r.ok ? ((await lireJson(r)).results || []) : [];
    };
    /* Deux recherches. Celle sur l'OBJET trouve les avis qui nomment la
       commune, quel qu'en soit l'acheteur (la Métropole pour un pont, la Région
       pour un lycée). Celle sur l'ACHETEUR trouve les marchés de la commune
       elle-même, dont l'objet ne la nomme presque jamais : « Construction
       cuisine centrale et salle de restauration ». Mesuré sur Neuville-sur-
       Saône : 2 marchés de travaux de la Ville par l'objet, 7 par l'acheteur.
       Un acheteur dont le nom contient celui de la commune n'est pas forcément
       elle (« Vannes Agglo ») : n'est gardé que l'avis qui porte son SIRET. */
    const prefixeSiren = prefixeSirenCommune(insee);
    /* Une ville publie beaucoup (241 avis en trois ans à Villefranche-sur-
       Saône, fournitures comprises) : la recherche par l'acheteur va jusqu'au
       maximum d'une réponse de l'API. */
    const [parObjet, parAcheteur] = await Promise.all([
      avis('objet'),
      prefixeSiren ? avis('nomacheteur', 100).catch(() => []) : [],
    ]);
    const vus = new Set(parObjet.map((rec) => rec.idweb));
    /* Les avis au format européen (eForms), dont les résultats de marché, ne
       portent pas le SIRET de l'acheteur : le groupe scolaire de la ZAC
       Belleroche, 8,84 M€ passés par la Ville de Villefranche-sur-Saône, était
       écarté faute de SIRET. Le nom d'acheteur que portent les avis signés du
       SIRET de la commune la désigne : un avis sans SIRET de ce même acheteur
       est donc aussi le sien. */
    const nomAcheteur = (rec) => unaccentLower(rec.nomacheteur || '').replace(/[^a-z0-9]+/g, ' ').trim();
    const signes = parAcheteur.filter((rec) => avisDeLaCommune(rec.donnees, prefixeSiren));
    const nomsDeLaCommune = new Set(signes.map(nomAcheteur).filter(Boolean));
    const sansSiret = (rec) => !/\b\d{14}\b/.test(typeof rec.donnees === 'string' ? rec.donnees : JSON.stringify(rec.donnees || ''));
    const deLaCommune = parAcheteur.filter((rec) => !vus.has(rec.idweb)
      && (signes.includes(rec) || (sansSiret(rec) && nomsDeLaCommune.has(nomAcheteur(rec)))));
    if (deLaCommune.length) console.log(`[demo-generate] BOAMP : ${parObjet.length} avis par l'objet, ${deLaCommune.length} de plus passés par la commune elle-même`);
    const rows = [...parObjet, ...deLaCommune]
      .map((rec) => ({
        title: String(rec.objet || '').slice(0, 240),
        date: String(rec.dateparution || ''),
        link: rec.url_avis || 'https://www.boamp.fr/',
        nature: String(rec.nature_libelle || ''),
        acheteur: String(rec.nomacheteur || ''),
        themes: Array.isArray(rec.descripteur_libelle) ? rec.descripteur_libelle.slice(0, 4).join(', ') : '',
        marche: (Array.isArray(rec.type_marche) ? rec.type_marche.join(' ') : String(rec.type_marche || '')).toUpperCase(),
        ...boampDetails(rec.donnees),
      }))
      .filter((x) => x.title && !BOAMP_NOT_A_PROJECT.test(x.title))
      .filter((x) => x.marche.includes('TRAVAUX') || BOAMP_SERVICE_DE_PROJET.test(x.title));
    // Un meme marche reparait a plusieurs dates (avis initial, rectificatif,
    // resultat). On garde l'occurrence la plus informative : un « Resultat de
    // marche » prouve que le contrat est attribue, donc que le chantier suit.
    const best = new Map();
    for (const x of rows) {
      const k = x.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 70);
      const prev = best.get(k);
      const score = /r[eé]sultat|attribution/i.test(x.nature) ? 2 : 1;
      if (!prev || score > prev.score) best.set(k, { ...x, score });
    }
    /* Les interventions de concessionnaire ne sont plus ecartees ici par une
       liste de marques : le depouillement des avis et le rapprochement les
       jugent sur le fond. La liste se trompait dans les deux sens (une
       mediatheque d'Orange ecartee, une conduite d'eau potable gardee). */
    let deduped = [...best.values()]
      .sort((a, b) => (a.date < b.date ? 1 : -1));

    /* Plafond : la liste BOAMP est tres compacte (une ligne par avis) et
       saturait a elle seule le quota de candidats de l'IA, evincant la presse
       et les pages de la mairie (mesure : 17 fiches sur 18 issues du BOAMP,
       ZERO de la presse alors que 22 articles avaient ete lus).
       Le tri de selection etait la RECENCE PURE, ce qui evinçait une ZAC
       majeure parue il y a quatorze mois derriere vingt refections de trottoir
       recentes. Au-dela du plafond, un appel IA court trie par interet urbain,
       en lisant la description officielle que le code extrayait deja sans
       jamais s'en servir. En dessous du plafond, aucun appel : ce serait du
       gaspillage pur. */
    if (deduped.length > BOAMP_MAX_ROWS) {
      deduped = await trierBoampParIa(deduped, communeNom);
    }
    deduped = deduped.slice(0, BOAMP_MAX_ROWS);
    rows.length = 0;
    rows.push(...deduped);
    rows.slice(0, 7).forEach((x) => onFinding?.({ kind: 'boamp', title: x.title.slice(0, 110), date: x.date }));
    return rows;
  } catch {
    return [];
  }
}

/* Tri des avis de marches par interet urbain, quand ils sont trop nombreux.
   Un seul appel court : environ 4 500 tokens en entree, 500 en sortie. Sa
   latence est gratuite en temps reel, la branche BOAMP etant la plus rapide des
   trois collectes et attendant deja les deux autres. */
const BOAMP_TRI_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    avis: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          index: { type: 'integer' },
          interet: {
            type: 'integer',
            description: '2 = opération d\'aménagement visible sur une carte (construction, réhabilitation lourde, requalification d\'espace public, ouvrage). 1 = travaux réels mais mineurs (réfection ponctuelle, mise aux normes). 0 = rien à montrer (entretien courant, marché à bons de commande, fournitures, prestation intellectuelle sans projet identifié).',
          },
        },
        required: ['index', 'interet'],
      },
    },
  },
  required: ['avis'],
};

async function trierBoampParIa(rows, communeNom) {
  try {
    const system = `Tu tries des avis de marchés publics de la commune de ${communeNom} pour une carte des projets urbains. Pour chaque avis, dis s'il correspond à quelque chose qu'un habitant pourrait voir sur une carte.

Fie-toi à la description officielle autant qu'à l'objet : un intitulé « Marché à bons de commande - voirie 2026 » dont la description décrit de l'entretien courant vaut 0, même s'il est récent. Une opération d'aménagement vaut 2 même si son avis est ancien.`;
    const user = JSON.stringify(rows.map((x, i) => ({
      index: i,
      objet: x.title,
      lieu: x.lieu || '',
      description: (x.description || '').slice(0, 300),
    })), null, 1);
    const out = await openAIStructured(
      [{ role: 'system', content: system }, { role: 'user', content: user }],
      'tri_boamp', BOAMP_TRI_SCHEMA, 2200, 45000, 0.1
    );
    const scores = new Map((out.avis || []).map((a) => [a.index, Number(a.interet) || 0]));
    const avant = rows.length;
    // Interet decroissant, puis recence : a interet egal, l'avis recent gagne
    const trie = rows
      .map((x, i) => ({ x, i, interet: scores.has(i) ? scores.get(i) : 1 }))
      .filter((r) => r.interet > 0)
      .sort((a, b) => (b.interet - a.interet) || (a.x.date < b.x.date ? 1 : -1))
      .map((r) => r.x);
    console.log(`[demo-generate] tri BOAMP par l'IA : ${trie.length}/${avant} avis retenus`);
    // Un tri qui vide tout est suspect : on garde alors l'ordre par recence
    return trie.length >= 3 ? trie : rows;
  } catch (e) {
    console.warn('[demo-generate] tri BOAMP :', e?.message);
    return rows;
  }
}
