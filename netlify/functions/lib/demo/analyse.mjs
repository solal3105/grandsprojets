/* ============================================================================
   LA PHASE D'ANALYSE

   L'enchaînement presse, avis, rapprochement et sélection, par étapes
   enregistrées, et l'arbitrage entre les projets de la commune et ceux des
   marchés publics.
   ============================================================================ */

import { normaliserUrl } from '../demo-exploration.mjs';
import { SOURCE_EXCERPT_CHARS } from './lecture.mjs';
import { moissonnerLaPresse } from './presse.mjs';
import {
  daterLesPages, depouillerLesAvis, RAISONS_D_ECART, rapprocherLesDescriptions,
} from './rapprochement.mjs';
import { EXPLO_BRUTS_MAX, messageSansProjet } from './reglages.mjs';
import { AMPLEURS_MAJEURES, selectionnerLesProjets, VERDICTS } from './selection.mjs';
import { hostOf } from './texte.mjs';

/* ─── Les marchés publics en dernier recours ───

   Un avis de marché apporte deux choses excellentes, l'adresse officielle du
   chantier et le maître d'ouvrage, et deux choses détestables, une prose
   administrative et aucun visuel. Mesure sur Lyon : les douze projets venus du
   site de la ville ont tous une vraie photo, les sept venus des avis n'en ont
   aucune, et leurs intitulés - « modernisation du système de sécurité incendie
   de l'université » - ne sont pas ce qu'on montre à un élu.

   La règle est donc : tant que la commune documente elle-même assez
   d'opérations, les avis ne créent pas de fiche et servent seulement à
   compléter les autres, ce que la fusion a déjà fait juste avant. Dès que la
   commune est muette, ils reprennent leur rôle de matière première, sans quoi
   il ne resterait rien à montrer.

   L'arbitrage se fait sur la LISTE EXTRAITE, pas sur le corpus : le paquet est
   construit avant de savoir combien la mairie donnera. Deux extractions
   successives auraient coûté 80 % de tokens et 65 % de temps en plus sur
   l'étape la plus chère, pour un résultat identique. */
const MARCHES_CIBLE = Number(process.env.DEMO_MARCHES_CIBLE) || 12;
// Mots distinctifs qu'une source doit partager avec un projet pour l'attester.

/* Un avis dont la sélection juge l'opération structurante ou notable n'entre
   pas dans cet arbitrage : il compte comme un projet que la commune documente.
   Villefranche-sur-Saône, 15/12/2026 : la carte gardait un passage piéton et
   un raccordement au chauffage urbain, lus dans la page « Travaux » du
   magazine, quand le groupe scolaire neuf de la ZAC Belleroche (8,84 M€)
   n'était attesté que par son marché. */
export function arbitrerMarches(projects, cible = MARCHES_CIBLE) {
  const majeur = (p) => AMPLEURS_MAJEURES.has(p.selection?.ampleur);
  const propres = projects.filter((p) => p.origine !== 'marche' || majeur(p));
  const marches = projects.filter((p) => p.origine === 'marche' && !majeur(p));
  if (!marches.length) return { retenus: projects, ecartes: [] };

  const places = Math.max(0, cible - propres.length);
  /* Les avis qui portent une adresse d'abord : ce sont les seuls qui se
     géocoderont, et un avis sans lieu propre finit de toute façon écarté plus
     loin, faute d'emplacement vérifiable. À adresse égale, le plus récent. */
  const classes = [...marches].sort((a, b) => {
    const adr = Number(Boolean(String(b.address || '').trim())) - Number(Boolean(String(a.address || '').trim()));
    if (adr) return adr;
    return String(b.marcheDate || '').localeCompare(String(a.marcheDate || ''));
  });
  const gardes = classes.slice(0, places);
  const ecartes = classes.slice(places);
  // L'ordre d'origine est preserve : il porte le classement de l'extraction.
  const gardesSet = new Set(gardes);
  return {
    retenus: projects.filter((p) => p.origine !== 'marche' || majeur(p) || gardesSet.has(p)),
    ecartes,
  };
}

/* L'ANALYSE qui suit la lecture, decoupee en ETAPES enregistrees chacune des
   qu'elle est finie, sur le modele de la redaction : la presse, les avis de
   marches (avec la datation des pages), le rapprochement des descriptions en
   operations, puis la selection de ce qui va sur la carte. Une etape ne part
   que si sa duree maximale tient avant l'echeance de l'invocation, et ses
   appels a l'IA sont bornes par cette duree : elle n'est donc jamais coupee
   par le mur des 60 s. Une etape qui n'a pas pu finir dans sa duree n'est pas
   enregistree et repart entiere au debut d'une invocation suivante ; une etape
   finie n'est jamais refaite.

   Les durees viennent de la generation de Montbrison du 17/11/2026 (141
   descriptions, 59 operations) : le rapprochement, en trois appels, a pris
   20 s. */
export const DUREES_DE_L_ANALYSE = {
  // Recherche web (4 a 5 s), puis les articles par quatre, lus chacun en 6 s et depouilles
  presse: 40000,
  // Un appel sur la liste compacte des avis, la datation des pages bornee a 10 s a cote
  avis: 30000,
  // Les lots de descriptions deux par deux, puis un second tour sur les operations
  rapprochement: 45000,
  // Un appel par lot de 12 operations, les lots ensemble, puis un second tour sur les oubliees
  selection: 45000,
};
// Les articles de presse ne commencent plus a etre lus passe ce delai dans l'etape
const PRESSE_LECTURE_MAX_MS = 20000;
const ETAPES_DE_L_ANALYSE = ['presse', 'avis', 'rapprochement', 'selection'];

/**
 * L'etape de l'analyse a lancer maintenant, ou null s'il faut une autre
 * invocation. Une etape part si sa duree tient dans le temps qui reste, ou si
 * l'invocation n'a encore rien fait : elle a alors tout son temps devant elle,
 * et attendre la suivante ne lui en donnerait pas davantage.
 */
export function etapeDeLAnalyse(analyse, resteMs, rienFait, durees = DUREES_DE_L_ANALYSE) {
  const etape = analyse.etape;
  if (!ETAPES_DE_L_ANALYSE.includes(etape)) return null;
  return durees[etape] <= resteMs || rienFait ? etape : null;
}

export async function coreAi(send, step, state, ctx = {}) {
  /* Brouillon d'une version precedente : la presse y etait deja passee si
     `pressePassee` est pose. */
  const analyse = state.analyse || (state.analyse = { etape: state.pressePassee ? 'avis' : 'presse' });
  const echeance = ctx.echeance ?? Infinity;
  let rienFait = !ctx.dejaOccupee;
  for (;;) {
    const etape = etapeDeLAnalyse(analyse, echeance - Date.now(), rienFait);
    if (!etape) break;
    const fin = Math.min(echeance, Date.now() + DUREES_DE_L_ANALYSE[etape]);
    const t0 = Date.now();
    const resultat = await ETAPES_ANALYSE[etape](send, step, state, fin);
    console.log(`[demo-generate] analyse : etape ${etape} finie en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    rienFait = false;
    if (etape === 'selection') {
      delete state.__continue;
      return resultat;
    }
    ctx.sauver?.();
  }
  state.__continue = true;
  return state;
}

const ETAPES_ANALYSE = {
  /* ÉTAGE PRESSE : seulement quand la commune et son intercommunalité n'ont
     pas déjà rempli le budget de matière. */
  async presse(send, step, state, fin) {
    state.pressePassee = true;
    const deja = (state.explo?.bruts || []).length;
    if (process.env.DEMO_PRESSE !== '0' && !(EXPLO_BRUTS_MAX > 0 && deja >= EXPLO_BRUTS_MAX)) {
      state.presseProjets = await moissonnerLaPresse(send, step, state, Math.min(fin, Date.now() + PRESSE_LECTURE_MAX_MS));
      state.presseUrls = [...new Set(state.presseProjets.map((p) => p.source_url))];
    }
    state.analyse.etape = 'avis';
  },

  /* Les avis de marches, en un appel : liste compacte, aucun risque de volume.
     Pendant ce temps, les pages encore sans date sont datees pour la selection. */
  async avis(send, step, state, fin) {
    step('ai2', 'start', 'Rapprochement et vérification', 'Un même chantier décrit par plusieurs pages ne fait qu\'une fiche');
    const [avis] = await Promise.all([
      depouillerLesAvis(state.commune, state.boamp, fin),
      daterLesPages([...(state.explo?.bruts || []), ...(state.presseProjets || [])]),
    ]);
    if (avis.length) console.log(`[demo-generate] avis de marches depouilles : ${avis.length} projet(s)`);
    state.analyse.avis = avis;
    state.analyse.etape = 'rapprochement';
  },

  async rapprochement(send, step, state, fin) {
    const { commune, mairie, news, boamp } = state;
    const bruts = [...(state.explo?.bruts || []), ...state.analyse.avis, ...(state.presseProjets || [])];

    const allowedUrls = new Set([
      ...mairie.urls,
      ...news.flatMap((n) => [n.link, n.sourceUrl].filter(Boolean)),
      ...boamp.map((b) => b.link),
      ...(state.presseUrls || []),
    ].map(normaliserUrl));
    const allowedHosts = new Set([...allowedUrls].map(hostOf).filter(Boolean));

    const retenus = bruts.filter((p) =>
      p.confidence !== 'basse'
      && (allowedUrls.has(normaliserUrl(p.source_url)) || allowedHosts.has(hostOf(p.source_url)))
    );

    /* RAPPROCHEMENT ET VÉRIFICATION : l'IA regroupe les descriptions par
       opération réelle et écarte ce qui n'en est pas une (voir
       rapprocherLesDescriptions). Elle juge aussi les interventions de
       concessionnaire de réseau, que des expressions régulières sur des noms de
       marques écartaient ici auparavant. */
    const { projets: operations, ecartes: nonRetenus } = await rapprocherLesDescriptions(commune, retenus, fin);
    const fusionnes = retenus.length - nonRetenus.length - operations.length;
    const parRaison = {};
    for (const e of nonRetenus) parRaison[e.raison] = (parRaison[e.raison] || 0) + 1;
    console.log(`[demo-generate] rapprochement : ${retenus.length} descriptions -> ${operations.length} operations (${fusionnes} fondue(s), ${nonRetenus.length} ecartee(s) : ${Object.entries(parRaison).map(([r, k]) => `${k} ${RAISONS_D_ECART[r] || r}`).join(', ') || 'aucune'})`);
    if (nonRetenus.length) {
      console.log(`[demo-generate] descriptions ecartees : ${nonRetenus.map((e) => `${e.projet.title} (${e.precision || RAISONS_D_ECART[e.raison]})`).join(' | ')}`);
    }
    Object.assign(state.analyse, { operations, fusionnes, candidates: bruts.length, etape: 'selection' });
    /* Les projets bruts sont fondus dans les operations : leur copie ne serait
       plus que relue et reecrite a chaque enregistrement. */
    delete state.analyse.avis;
    if (state.explo) state.explo.bruts = [];
    state.presseProjets = [];
  },

  async selection(send, step, state, fin) {
    const { commune, mairie } = state;
    const { fusionnes, candidates: beforeFilter } = state.analyse;
    let projects = state.analyse.operations;

    /* SELECTION : ce qu'un habitant appellerait un projet de sa commune, actuel
       et significatif (voir selectionnerLesProjets). Elle passe avant
       l'arbitrage des marches, pour que la reserve d'avis qui peut regarnir une
       carte courte ne contienne que des operations retenues. */
    const { gardees, ecartees: horsCarte } = await selectionnerLesProjets(commune, projects, mairie.pdfs || [], fin);
    projects = gardees;
    console.log(`[demo-generate] selection : ${gardees.length} operation(s) gardee(s), ${horsCarte.length} ecartee(s)`);
    for (const p of horsCarte) console.log(`[demo-selection] ecartee (${VERDICTS[p.selection.verdict]}, ${p.selection.ampleur || '?'}) ${p.title} :: ${p.selection.derniere_etape} :: ${p.selection.precision}${p.selection.corrige ? ` :: corrigé : ${p.selection.corrige}` : ''}`);
    for (const p of gardees) console.log(`[demo-selection] gardee (${p.selection.etat || '?'}, ${p.selection.ampleur || '?'}) ${p.title} :: ${p.selection.derniere_etape}${p.selection.corrige ? ` :: corrigé : ${p.selection.corrige}` : ''}`);
    state.stats.selection = {
      gardees: gardees.length,
      ecartees: horsCarte.map((p) => ({ titre: p.title, verdict: p.selection.verdict, ampleur: p.selection.ampleur, derniere_etape: p.selection.derniere_etape, precision: p.selection.precision, ...(p.selection.corrige ? { corrige: p.selection.corrige } : {}) })),
    };
    for (const p of [...gardees, ...horsCarte]) delete p.descriptions_lues;

    /* La matiere de l'article : l'extrait de la page qui presente le mieux
       l'operation, suivi des citations relevees mot pour mot sur ses autres
       pages. Chaque page de l'operation a ainsi sa phrase dans la matiere,
       au lieu de la seule page porteuse. */
    for (const p of projects) {
      const principal = (p.page_excerpt || [p.description, p.evidence_quote].filter(Boolean).join('\n\n'))
        .slice(0, SOURCE_EXCERPT_CHARS);
      const autres = (p.citations || [])
        .map((c) => c.citation)
        .filter((c) => c && !principal.includes(c));
      p.source_excerpt = [principal, ...autres.map((c) => `« ${c} »`)].join('\n\n');
      delete p.page_excerpt;
    }

    if (fusionnes) {
      send({ type: 'rejected', kind: 'doublon', count: fusionnes });
    }

    /* Seul le vide arrete la generation. Un ou deux projets attestes suffisent a
       monter une carte, et la brievete sera annoncee apres le geocodage. */
    if (!projects.length) {
      send({ type: 'error', kind: 'sans-projet', message: messageSansProjet(commune.nom) });
      return null;
    }

    const { retenus: gardes, ecartes } = arbitrerMarches(projects);
    projects = gardes;
    state.marchesReserve = ecartes;
    if (ecartes.length) {
      const propres = projects.filter((p) => p.origine !== 'marche').length;
      const raison = propres >= MARCHES_CIBLE ? 'abondance' : 'plafond';
      console.log(`[demo-generate] marches publics ecartes : ${ecartes.length} (motif ${raison}, ${propres} projet(s) documente(s) par la commune)`);
      send({ type: 'rejected', kind: 'marche', count: ecartes.length, raison, titles: ecartes.map((p) => p.title).slice(0, 12) });
    }

    step('ai2', 'done', 'Projets vérifiés', `${projects.length} projets attestés par les sources`);
    /* La CITATION voyage avec chaque projet attesté. L'écran en fait la matière
       de sa pièce de papier : c'est la phrase relevée dans la source qui prouve
       que le projet existe, et c'est elle qui distingue un recensement d'une
       liste produite par une IA. */
    send({
      type: 'projects',
      items: projects.map((p) => ({
        title: p.title,
        category_slug: p.category_slug,
        quote: String(p.evidence_quote || '').slice(0, 180),
        media: hostOf(p.source_url) || '',
      })),
    });

    state.projects = projects;
    state.stats.pages_lues = state.stats.pages_lues || 0;
    state.stats.candidates = beforeFilter;
    state.stats.marches_ecartes = ecartes.length;

    // Le paquet de sources ne sert plus : on allège le brouillon. On garde
    // toutefois un index reduit des pages (titre, images, debut de texte) : la
    // phase illustrations, qui tourne plus tard, en a besoin pour rattacher une
    // photo de la mairie au bon projet.
    /* Index reduit des pages, pour la seule phase des illustrations : elle a
       besoin de rattacher une photo de la mairie au bon projet, rien de plus.

       Ce resserrement compte plus qu'il n'y parait. Le brouillon est relu ET
       reecrit a chaque tranche, et la localisation en compte jusqu'a quatorze :
       tout ce qu'on y laisse dormir se paie autant de fois. Depuis que la
       collecte peut rapporter soixante-dix pages au lieu de trente, un index
       genereux couterait plusieurs centaines de kilo-octets par tranche.
       Ne sont donc gardees que les pages qui portent VRAIMENT une image. Le texte
       des blocs, lui, n'est PAS raccourci : c'est exactement ce qui sert a
       reconnaitre lequel parle du projet, et l'amputer ferait retomber le
       rattachement sur la page entiere, c'est-a-dire sur la photo du voisin. */
    state.mairie.pages = mairie.pages
      .filter((p) => p.images?.length || p.blocs?.some((b) => b.images?.length))
      .map((p) => ({
        url: p.url,
        title: p.title,
        images: (p.images || []).slice(0, 8),
        blocs: (p.blocs || []).filter((b) => b.images?.length).slice(0, 25),
        text: (p.text || '').slice(0, 1500),
      }));
    state.news = [];
    state.boamp = [];
    /* L'exploration est finie : son etat - la file, ses centaines d'adresses, les
       echantillons de gabarit, les projets bruts deja fondus - n'a plus aucun
       lecteur, et le brouillon est relu jusqu'a quatorze fois par la phase de
       localisation. Tout ce qui reste ici se paierait a chaque tranche. */
    state.explo = null;
    state.analyse = null;
    state.mairie.candidates = [];
    state.mairie.accueilTexte = '';
    state.mairie.navigation = [];
    if (state.epci) state.epci = { nom: state.epci.nom, host: state.epci.host };
    return state;
  },
};
