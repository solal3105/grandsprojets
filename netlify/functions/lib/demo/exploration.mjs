/* ============================================================================
   L'EXPLORATION DU SITE DE LA MAIRIE

   La lecture page par page, par vagues, de ce que le site relie, jusqu'à la
   liste des projets relevés avec leurs citations.
   ============================================================================ */

import { createHash } from 'node:crypto';
import { slugify } from '../../../../admin-src/src/lib/securite.js';
import {
  empreinteGabarit, estUnePageExplorable, estUnPdf, FileExploration, GABARIT_RESTE_MIN,
  normaliserUrl, retirerGabaritConnu,
} from '../demo-exploration.mjs';
import { coreAi } from './analyse.mjs';
import {
  CARREFOURS_MAX, choisirLesDocumentsALire, ecarterLesHorsSujet, estUnCarrefour, lirePage, lirePdf,
  PAGE_LIENS_SOUMIS,
} from './lecture.mjs';
import {
  collectPageLinks, collectPdfLinks, extractImageUrls, extractPageBlocks, looksLikeCode,
} from './liens.mjs';
import { openAIStructured } from './openai.mjs';
import { EXPLO_BRUTS_MAX, PAGE_TEXT_BRUT_CHARS, PDF_PAR_PAGE_MAX, PHASE_BUDGET_MS } from './reglages.mjs';
import { fetchCapped, UA } from './reseau.mjs';
import { dateDeMiseAJour, dateDePublication } from './sources-projet.mjs';
import { hostOf, stripHtml, unaccentLower } from './texte.mjs';
import { signalerSource } from './trouvailles.mjs';

const PDF_TOTAL_MAX = 40;
const DOCS_VUS_MAX = 240;
const DOCS_PAR_PAGE_VUS = 60;

/* ─── PHASE EXPLORATION ───

   Elle remplace l'ancien couple « tout collecter puis tout dépouiller d'un
   coup ». On ouvre une vague de pages, on lit chacune séparément, et ce qu'on y
   trouve désigne la vague suivante. L'exploration s'enfonce là où elle trouve,
   s'arrête là où elle ne trouve rien.

   Découpée en tranches comme la localisation : une métropole demande plusieurs
   dizaines de pages, ce qui ne tient pas dans une invocation. */
/* Lectures menees de front. CINQ, et ce chiffre est une mesure, pas un gout :
   a huit comme a dix, les connexions sortantes partent en echec en rafale
   (verifie deux fois, dont une campagne entiere faussee) ; a cinq, une sonde
   de soixante-cinq pages passe sans un seul echec. */
const VAGUE_TAILLE = 5;
/* Plafond de securite, pas un arbitrage : aucune commune francaise ne publie
   trois cents pages qui decrivent des operations d'amenagement. L'exploration
   s'arrete normalement parce qu'elle a vide sa file, pas parce qu'elle a
   atteint un quota.
   Il n'y a plus d'arret « au bout de N vagues sans resultat » : c'etait un pari
   sur l'ordre de la file, et il a fait perdre l'ecoquartier de Ploudalmezeau,
   dont la fiche detaillee attendait derriere vingt pages sans interet. */
/* Reglable sans deploiement : 300 est le mode exhaustif (Lyon rend 53 fiches
   en 10 minutes), 120 un mode salon plus court. Le cout et la duree suivent
   presque lineairement le nombre de pages. */
const EXPLO_PAGES_MAX = Number(process.env.DEMO_PAGES_MAX) || 300;
// Pages repechees au plus quand l'abondance arrete la lecture : celles dont
// l'intitule annonce CLAIREMENT une operation majeure ne restent pas de cote.
const REPECHAGE_MAX = 15;

/* Le REPECHAGE, filet de l'arret par abondance.
   Couper a cent projets laisse une file du meme tonneau que ce qu'on a lu :
   c'est mesure, la pertinence d'un lien se predit mal. Mais un intitule qui
   annonce sans ambiguite une operation majeure - ZAC, ecoquartier,
   requalification, grand projet nomme - est l'exception ou le titre suffit.
   Une derniere lecture des intitules restants les retient, on les lit, puis on
   ferme : rien de manifestement en or ne part dans la part mise de cote. */
async function repecherLesTitresEnOr(communeNom, restantes) {
  if (!restantes.length) return [];
  try {
    const system = `La lecture du site de ${communeNom} s'arrete : assez de projets sont deja reperes. Voici les intitules des pages qui ne seront PAS lues. Ne retiens que celles dont l'intitule annonce SANS AMBIGUITE une operation d'amenagement majeure : une ZAC, un ecoquartier, une requalification, un grand projet urbain nomme, un equipement structurant en construction. Un intitule vague, generique ou de vie quotidienne ne se repeche pas : dans le doute, laisse. Rends au plus ${REPECHAGE_MAX} index.`;
    const user = restantes.map((l, i) => `${i}. ${l.label || l.url}`).join('\n');
    const out = await openAIStructured(
      [{ role: 'system', content: system }, { role: 'user', content: user }],
      'repechage_titres', TRI_SCHEMA_REPECHAGE, 600, 40000, 0.1
    );
    return [...new Set(out.garder || [])]
      .filter((i) => Number.isInteger(i) && i >= 0 && i < restantes.length)
      .slice(0, REPECHAGE_MAX)
      .map((i) => restantes[i]);
  } catch (e) {
    console.warn(`[demo-generate] repechage indisponible :: ${e?.message}`);
    return [];
  }
}

const TRI_SCHEMA_REPECHAGE = {
  type: 'object',
  additionalProperties: false,
  properties: {
    garder: {
      type: 'array',
      description: 'Index des intitules qui annoncent sans ambiguite une operation majeure.',
      items: { type: 'integer' },
    },
  },
  required: ['garder'],
};
// Pages qui servent a reconnaitre le gabarit du site, en plus de l'accueil.
const GABARIT_ECHANTILLONS = 4;
/* Texte garde par page dans l'index des visuels. Assez pour reconnaitre de quoi
   parle la page, assez court pour que le brouillon reste transportable : il est
   relu et reecrit a chaque tranche des phases suivantes. */
const INDEX_TEXTE_MAX = 1500;
/* L'index voyage dans le brouillon pendant toutes les phases suivantes : borne
   en pages et en blocs, sinon une exploration de quatre-vingt-dix pages ferait
   transporter un mega-octet a chaque tranche de localisation. */
const INDEX_PAGES_MAX = 80;
const INDEX_BLOCS_MAX = 12;
const EXPLO_TOURS_MAX = 12;
// Tranches consecutives sans une seule page lue avant d'abandonner l'exploration
// et de continuer avec ce qui a deja ete trouve.
const TRANCHES_VIDES_MAX = 2;
// Priorité donnée aux liens rapportés par une page selon ce qu'elle valait :
// descendre depuis une page de projets est bien plus prometteur que descendre
// depuis une page quelconque.
const PRIORITE = { forte: 3, moyenne: 1, nulle: 0 };
// Priorite d'une candidate dont l'intitule annonce une operation, des le tri
const PRIORITE_OPERATION = 2;

export async function coreExplore(send, step, state, ctx = {}) {
  /* La lecture est finie et enregistrée : l'invocation reprend à l'étape de
     l'analyse où la précédente s'est arrêtée, sans relire une page. */
  if (state.explo?.lectureFinie) return coreAi(send, step, state, ctx);
  const { commune, mairie } = state;
  const explo = state.explo || (state.explo = {
    file: new FileExploration({ hote: mairie.host }).serialiser(),
    bruts: [],
    tours: 0,
    pagesLues: 0,
    /* Tranches consecutives qui n'ont pas reussi a lire UNE page. Deux d'affilee
       signifient que le site ou la liaison IA ne repondent plus : on finalise
       avec ce qu'on a plutot que de bruler les douze tranches du quota a ne
       rien faire. Mesure le 24/08 : douze tranches consommees pour douze pages,
       et le visiteur aurait attendu quatre minutes devant une carte vide. */
    tranchesVides: 0,
    amorcee: false,
  });
  explo.tours++;

  const file = FileExploration.restaurer(explo.file);
  if (!explo.amorcee) {
    const racine = normaliserUrl(`https://${mairie.host}/`);
    // L'accueil est lu A PART, jamais comme candidate : il se recrutait
    // lui-meme via son lien « Accueil » et repassait par la file pour rien.
    const candidates = (mairie.candidates || []).filter((l) => normaliserUrl(l.url) !== racine);
    const gardees = await ecarterLesHorsSujet(commune.nom, candidates);
    /* Un intitule qui annonce a lui seul une operation passe en tete, juste
       apres les pages qu'une page de projets recommande : 97 des 120 pages
       ainsi designees ont donne un projet au rejeu du tri (voir
       ecarterLesHorsSujet). Les autres restent en file, a lire ensuite. */
    for (const l of gardees) file.ajouter(l.url, l.label, l.operation ? PRIORITE_OPERATION : 0);
    file.marquerVue(racine);
    explo.siteHierarchique = gardees.siteHierarchique
      ?? candidates.filter((l) => estUnCarrefour(l.url)).length <= CARREFOURS_MAX;
    explo.amorcee = true;
    console.log(`[demo-generate] exploration ${commune.nom} : ${candidates.length} candidate(s), ${candidates.length - gardees.length} ecartee(s) sur l'intitule, ${file.restantes} a ouvrir`);
    /* L'ACCUEIL est depouille lui aussi, une fois : une petite commune presente
       souvent ses projets directement en page d'accueil, et l'ancien modele la
       versait au corpus. Le gabarit ne s'y applique pas, il en est la source. */
    try {
      const luAccueil = await lirePage(commune, { url: `https://${mairie.host}/`, title: 'Accueil du site de la mairie', text: mairie.accueilTexte || '' }, []);
      signalerSource(send, state.stats, { kind: 'page', title: 'Accueil du site de la mairie', domain: mairie.host });
      for (const pr of luAccueil.projets) {
        explo.bruts.push(pr);
        send({ type: 'ai-item', phase: 'ai1', title: pr.title, quote: (pr.evidence_quote || '').slice(0, 220), domain: hostOf(pr.source_url) });
      }
      explo.pagesLues++;
    } catch (e) {
      console.warn(`[demo-generate] lecture de l'accueil impossible :: ${e?.message}`);
    }
    // Les candidates sont dans la file : leur copie du brouillon a fini d'exister
    state.mairie.candidates = [];
  }

  /* Les liens DECOUVERTS en lisant passent par le meme tri que les candidates
     de depart. Ils entraient sans aucun filtre, et c'est par eux que la
     lecture se perdait : mesure le 10/11/2026 sur vienne.fr, une fois les
     candidates triees, 128 pages decouvertes ont encore ete lues, dont 104
     pour rien ; 94 etaient des fiches « /download/... » recommandees par les
     pages d'urbanisme (zonages du PLU, dossiers d'antennes relais,
     reglements). Le tri se fait par paquet, en tete de tranche, sur ce que la
     tranche precedente a recolte. */
  if (explo.aTrier?.length) {
    const paquet = explo.aTrier;
    explo.aTrier = [];
    const gardees = await ecarterLesHorsSujet(commune.nom, paquet, {
      hierarchique: explo.etage === 'epci' ? true : (explo.siteHierarchique ?? true),
    });
    for (const l of gardees) file.ajouter(l.url, l.label, Math.max(l.priorite || 0, l.operation ? PRIORITE_OPERATION : 0));
    console.log(`[demo-generate] liens decouverts : ${paquet.length} soumis au tri, ${paquet.length - gardees.length} ecarte(s)`);
  }

  step('ai1', 'start',
    explo.tours === 1 ? 'Lecture du site de la mairie, page par page' : 'Lecture en cours',
    explo.tours === 1
      ? `${file.restantes} page(s) candidate(s), chacune lue séparément`
      : `${explo.bruts.length} projet(s) repéré(s), ${file.restantes} page(s) en attente`);

  /* Le gabarit s'apprend sur l'accueil ET sur les premieres pages lues : mesure
     sur Ploudalmezeau, l'accueil seul laissait passer « Ouvrir la barre
     d'outils Outils d'accessibilite Augmenter le texte », qui se retrouvait
     dans l'extrait servant a localiser le projet. */
  /* References du gabarit : l'accueil ET les echantillons, comptes SEPAREMENT.
     Un enchainement n'est du gabarit que s'il figure sur au moins deux
     references : le menu et le pied de page y sont, un teaser unique n'y est
     pas. Voir empreinteGabarit. */
  const etageEpci = explo.etage === 'epci';
  const accueilRef = etageEpci ? (state.epci?.accueilTexte || '') : (mairie.accueilTexte || '');
  const hoteEtage = etageEpci ? state.epci.host : mairie.host;
  /* Pendant l'etage intercommunal, la COHERENCE avec la commune est un filtre,
     pas une esperance : aucun lien n'entre en file, ni n'est montre au modele,
     s'il ne nomme pas la commune dans son adresse ou son intitule. Sans ce
     verrou, les pages de la metropole se recommandaient entre elles et la
     lecture partait sur les projets de toute l'agglomeration - mesure sur
     Quincieux : deux cents pages de grandlyon.com lues, la gare routiere de
     Gerland dans la moisson. */
  const slugCommune = slugify(commune.nom);
  const motCommune = unaccentLower(commune.nom);
  const nommeLaCommune = (l) => {
    const meule = unaccentLower(`${l.url} ${l.label || ''}`);
    return meule.includes(slugCommune) || meule.includes(motCommune);
  };
  const gabarit = empreinteGabarit([accueilRef, ...(explo.echantillons || [])]);
  // Le menu du site, sous forme normalisee : retire des liens soumis au modele
  const navSet = new Set((mairie.navigation || []).map(normaliserUrl));
  const t0 = Date.now();
  // Pages en echec de la tranche, remises en file a la SORTIE de la boucle
  const echecs = [];
  // Pages consommees par la tranche, lectures abouties ET ecartees legitimes :
  // c'est la mesure d'avancement, pas le seul compte des lectures IA.
  let traitees = 0;

  const assezDeMatiere = () => EXPLO_BRUTS_MAX > 0 && explo.bruts.length >= EXPLO_BRUTS_MAX;
  /* Empreintes des textes deja lus, pour ne jamais payer deux fois la meme
     page servie sous deux adresses. Elles voyagent en tableau dans l'etat
     serialise, d'une tranche a l'autre. */
  const empreintes = new Set(explo.empreintes || []);
  /* Liens decouverts pendant cette tranche, en attente du tri. Une adresse
     deja en file ou deja lue n'y passe pas : elle ne fait que remonter sa
     priorite, comme avant. */
  const aTrier = new Map();
  const proposer = (l, priorite) => {
    if (file.connue(l.url)) { file.ajouter(l.url, l.label, priorite); return; }
    if (!estUnePageExplorable(l.url, file.hote)) return;
    const cle = normaliserUrl(l.url);
    const deja = aTrier.get(cle);
    if (deja) deja.priorite = Math.max(deja.priorite, priorite);
    else aTrier.set(cle, { url: l.url, label: l.label, priorite });
  };

  /* Lecture d'un document PDF de la commune. Il passe par la meme lecture
     qu'une page, tranche par tranche (voir lirePdf), et rend un resultat de la
     meme forme : sans gabarit a apprendre, sans liens ni visuels a suivre. */
  const lireUnDocument = async (candidate) => {
    const lu = await lirePdf(commune, candidate).catch(() => null);
    if (!lu) return { ecartee: true };
    if (process.env.DEMO_DUMP) console.log(`[demo-pages] ${lu.projets.length} projet(s) | document | ${candidate.url}`);
    return {
      candidate, page: { url: candidate.url, data: '' }, lu, texte: lu.texte.slice(0, PAGE_TEXT_BRUT_CHARS),
      echantillon: null, horsSieges: [], images: [], blocs: [],
    };
  };

  const lireUne = async (candidate) => {
    // Un PDF choisi parmi les documents du site part directement a sa lecture
    if (estUnPdf(candidate.url)) return lireUnDocument(candidate);
    const page = await fetchCapped(candidate.url, { headers: UA }, 6000, 400000);
    if (!page) return { echec: candidate };
    /* Une page de la mairie qui redirige HORS du site n'est pas une page de
       la mairie : la lire la verserait a l'allowlist d'attestation, et une
       fiche pourrait citer un site tiers comme source officielle. */
    if (hostOf(page.url) !== hostOf(`https://${hoteEtage}`)) return { ecartee: true };
    /* La MEME page sous une autre adresse. Une redirection mene souvent
       plusieurs adresses du sitemap vers une seule page : sur
       saintgenislaval.fr, 88 adresses « decision-ndeg2025-... » redirigent
       toutes vers la liste des actes administratifs, qui etait lue 89 fois. L'adresse d'arrivee est marquee vue des la reception (ce
       passage est synchrone, deux lecteurs ne peuvent pas la reclamer
       ensemble), et une adresse d'arrivee deja vue n'est pas relue. Le
       controle precede celui du type : un meme document servi sous deux
       adresses n'est pas lu deux fois non plus. */
    if (normaliserUrl(page.url) !== candidate.cle) {
      if (file.dejaOuverte(page.url)) return { ecartee: true, doublon: page.url };
      file.marquerVue(page.url);
    }
    /* Ce qui n'est pas du HTML n'est pas une page : un PDF servi sans
       extension (saintgenislaval.fr/print/pdf/node/415 rend application/pdf)
       passait par stripHtml et partait a la lecture sous forme d'octets
       compresses. Mesure le 10/11/2026 : 20 lectures de ce genre sur ce seul
       site, aucune n'a rien donne. Un PDF ainsi reconnu part a la lecture des
       documents, a son adresse d'arrivee ; le reste est ecarte. Le texte deja
       recu, borne et decode comme du texte, n'est pas un PDF exploitable :
       lirePdf le recharge en octets. */
    const type = String(page.headers?.get?.('content-type') || '');
    if (/application\/(x-)?pdf/i.test(type)) return lireUnDocument({ ...candidate, url: page.url });
    if (type && !/html|xml|text\//i.test(type)) return { ecartee: true };
    const brut = stripHtml(page.data).slice(0, PAGE_TEXT_BRUT_CHARS);
    /* Meme texte, meme page, quelle que soit l'adresse : les CMS publient une
       page sous son alias et sous son chemin technique sans redirection. */
    const empreinte = createHash('sha1').update(brut).digest('hex').slice(0, 16);
    if (empreintes.has(empreinte)) return { ecartee: true, doublon: page.url };
    empreintes.add(empreinte);
    const texte = retirerGabaritConnu(brut, gabarit);
    // Une page qui ne dit rien de plus que le gabarit du site n'a aucun
    // contenu propre : on ne paie pas une lecture pour l'apprendre.
    if (texte.length < GABARIT_RESTE_MIN || looksLikeCode(texte)) return { ecartee: true };

    const liens = [];
    collectPageLinks(page.data, page.url, hoteEtage, liens);
    /* On soumet tous les liens PAS ENCORE LUS, y compris ceux qui attendent
       deja dans la file : c'est ainsi qu'une page de sommaire fait remonter
       ses fiches detaillees en tete, au lieu de les laisser au fond d'une
       file alimentee par le sitemap. */
    /* Les 60 sieges de la soumission vont d'abord aux liens INCONNUS de la
       file : une candidate deja en attente sera lue de toute facon, elle n'a
       besoin que d'une eventuelle remontee de priorite. */
    const nouveaux = liens
      .filter((l) => !file.dejaOuverte(l.url) && !navSet.has(normaliserUrl(l.url)))
      .filter((l) => !etageEpci || nommeLaCommune(l))
      .sort((x, y) => Number(file.connue(x.url)) - Number(file.connue(y.url)));
    /* Les documents de la page partent AVEC elle au jugement : c'est le seul
       moment ou quelqu'un a sous les yeux a la fois le texte de la page et la
       liste de ses fichiers. Tous ceux qu'on a croises sont aussi rendus, pour
       le choix des documents a lire une fois le site epuise. */
    const documentsVus = collectPdfLinks(page.data, page.url, DOCS_PAR_PAGE_VUS);
    const documents = documentsVus.slice(0, PDF_PAR_PAGE_MAX);

    try {
      const lu = await lirePage(commune, { url: page.url, title: candidate.label, text: texte }, nouveaux, 'mairie', documents);
      if (process.env.DEMO_DUMP) {
        // Rendement page par page : la matiere premiere du reglage de l'arret
        console.log(`[demo-pages] ${lu.projets.length} projet(s) | interet ${lu.interet} | ${candidate.priorite > 0 ? 'chaude' : 'froide'} | ${page.url}`);
      }
      /* L'echantillon de gabarit ne part qu'avec une lecture ABOUTIE : verse
         avant l'appel, une page remise en file apres echec retrouvait son
         propre texte dans le gabarit a la relecture, et en ressortait vide. */
      return {
        candidate, page, lu, texte, documentsVus,
        echantillon: brut.slice(0, 4000),
        horsSieges: nouveaux.slice(PAGE_LIENS_SOUMIS),
        images: extractImageUrls(page.data, page.url, 24),
        blocs: extractPageBlocks(page.data, page.url),
      };
    } catch (e) {
      console.warn(`[demo-generate] lecture impossible : ${candidate.url} :: ${e?.message}`);
      // La page sera relue : son texte ne doit pas passer pour deja lu
      empreintes.delete(empreinte);
      return { echec: candidate };
    }
  };

  // Ce qu'une page lue apporte : projets, dossiers, liens a suivre, visuels.
  const traiter = (r) => {
    explo.pagesLues++;
    /* Une trouvaille PAR page lue : le compteur de sources de l'ecran dit
       le vrai compte (il comptait une vague de cinq pour une), et le fil
       montre chaque page ouverte au lieu d'un cumul. */
    signalerSource(send, state.stats, { kind: 'page', title: r.candidate.label || r.page.url, domain: hostOf(r.page.url) });
    // Un document n'a pas d'echantillon : il ne porte pas le gabarit du site
    if (r.echantillon && (explo.echantillons = explo.echantillons || []).length < GABARIT_ECHANTILLONS) {
      explo.echantillons.push(r.echantillon);
    }
    for (const p of r.lu.projets) {
      if (etageEpci) {
        /* Les pages d'amorce de l'etage (rubriques d'amenagement) parlent de
           toute la metropole : le verrou sur les LIENS ne suffit pas, les
           projets vitrines qu'elles decrivent elles-memes (La Duchere, place
           Grandclement...) entraient dans la recolte d'une petite commune et
           voyageaient jusqu'au filet du geocodage pour rien. Un projet de
           l'etage qui ne nomme la commune ni dans son texte ni par sa page
           source est un projet d'ailleurs : il ne quitte pas la page. */
        const texteDuProjet = `${p.title || ''} ${p.place || ''} ${p.address || ''} ${p.geo_query || ''} ${p.description || ''}`;
        if (!nommeLaCommune({ url: p.source_url || '', label: texteDuProjet })) continue;
        // La source est l'intercommunalite : l'attestation reste officielle,
        // le lecteur de la fiche voit d'ou elle vient.
        p.sources = [{ url: p.source_url, type: 'intercommunalite' }];
      }
      // Les dates de la page, relevees pendant qu'on l'a en main : la selection en a besoin
      if (r.page?.data) { p.page_publiee = dateDePublication(r.page.data); p.page_modifiee = dateDeMiseAJour(r.page.data); }
      explo.bruts.push(p);
      send({ type: 'ai-item', phase: 'ai1', title: p.title, quote: (p.evidence_quote || '').slice(0, 220), domain: hostOf(p.source_url) });
    }
    /* Les dossiers que la lecture a reconnus sur cette page. Ils sont deja
       juges pertinents : ils entrent tels quels, avec l'adresse de leur page,
       et se montrent a l'ecran au fur et a mesure. */
    for (const d of r.lu.dossiers || []) {
      if (state.mairie.pdfs.length >= PDF_TOTAL_MAX) break;
      if (state.mairie.pdfs.some((p) => p.url === d.url)) continue;
      state.mairie.pdfs.push(d);
      signalerSource(send, state.stats, { kind: 'pdf', title: d.label, domain: 'document officiel' });
    }
    /* Les liens que cette page recommande. La priorite ne decide plus de ce
       qu'on lira - la file est destinee a etre videe - seulement de l'ordre :
       une page designee par une page de projets a des chances de donner plus
       vite, autant commencer par elle. */
    for (const l of r.lu.suivants) proposer(l, PRIORITE[r.lu.interet] ?? 1);
    /* Tous les PDF croises sont notes : quand le site sera epuise, un seul
       jugement choisira ceux qui valent d'etre lus. */
    for (const d of r.documentsVus || []) {
      const vus = (explo.docsVus = explo.docsVus || []);
      if (vus.length >= DOCS_VUS_MAX) break;
      if (!vus.some((x) => x.url === d.url)) vus.push({ url: d.url, label: d.label || '', page: r.candidate.label || '' });
    }
    /* Les liens qu'on n'a PAS pu soumettre au modele, au-dela des 60 sieges,
       n'en disparaissent pas pour autant : sur une page qui parle
       d'amenagement, ils entrent en file a priorite basse. Elle est faite
       pour etre videe, et ses gardes bornent deja le cout. */
    if (r.lu.interet !== 'nulle' && r.horsSieges?.length) {
      for (const l of r.horsSieges) proposer(l, 0);
    }
    // L'index d'images sert plus tard à rattacher un visuel officiel au projet
    if (r.images.length || r.blocs.length) {
      /* Index des visuels, pour la phase des illustrations. Le TEXTE y est
         conserve, ampute mais present : c'est lui qui permet de reconnaitre
         que cette page parle de ce projet-la. Sans lui, seul le rattachement
         par bloc fonctionnait, et le repli « page entiere » ne se declenchait
         jamais - releve sur Lyon, deux vraies photos sur sept la ou toutes
         les fiches issues du site de la ville en avaient une. */
      if (state.mairie.pages.length < INDEX_PAGES_MAX) {
        state.mairie.pages.push({
          url: r.page.url,
          title: r.candidate.label,
          text: r.texte.slice(0, INDEX_TEXTE_MAX),
          images: r.images.slice(0, 8),
          blocs: r.blocs.filter((b) => b.images?.length).slice(0, INDEX_BLOCS_MAX),
        });
      }
    }
    if (!state.mairie.urls.includes(r.page.url)) state.mairie.urls.push(r.page.url);
  };

  /* LECTEURS EN CONTINU, et non plus par vagues. Une vague de cinq attendait
     la plus lente de ses cinq pages avant d'en ouvrir une sixieme : une page
     lente (site qui traine, reprise de l'IA) immobilisait quatre places. Ici,
     cinq lecteurs puisent chacun dans la file des qu'ils ont fini, ce qui
     garde exactement cinq connexions ouvertes au plus, la mesure de
     VAGUE_TAILLE, sans temps mort. Chaque lecteur prend la meilleure
     candidate du moment : une page qui vient d'en recommander d'autres les
     fait passer devant sans attendre la fin d'une vague. */
  let enCours = 0;
  const enAttente = [];
  const reveiller = () => { while (enAttente.length) enAttente.shift()(); };
  const peutOuvrir = () => Date.now() - t0 < PHASE_BUDGET_MS
    && explo.pagesLues + enCours < EXPLO_PAGES_MAX
    && (!assezDeMatiere() || explo.repechageFait);
  const lecteur = async () => {
    while (peutOuvrir()) {
      const [candidate] = file.vague(1);
      if (!candidate) {
        // File vide pour l'instant : une lecture en cours peut encore la nourrir
        if (!enCours) break;
        await new Promise((ok) => enAttente.push(ok));
        continue;
      }
      enCours++;
      let r = null;
      try { r = await lireUne(candidate); } catch { r = { echec: candidate }; }
      enCours--;
      /* Les pages en echec sont MISES DE COTE, et ne retournent en file qu'a la
         FIN de la tranche : remises immediatement, elles restaient en tete du
         classement et etaient repiochees quelques secondes plus tard, dans la
         meme fenetre de coupure, ou leur seconde chance se consumait pour rien.
         Ce sont precisement les pages les plus prioritaires qui mouraient en
         premier. */
      if (r?.echec) echecs.push(r.echec);
      else if (r) traitees++;
      if (r?.doublon && process.env.DEMO_DUMP) console.log(`[demo-doublon] ${candidate.url} -> ${r.doublon}`);
      if (r && !r.echec && !r.ecartee) traiter(r);
      reveiller();
    }
    reveiller();
  };
  await Promise.all(Array.from({ length: VAGUE_TAILLE }, lecteur));
  explo.empreintes = [...empreintes];
  explo.aTrier = [...aTrier.values()];

  /* Les echecs retournent en file MAINTENANT, hors de la fenetre de coupure
     qui les a fait tomber : ils seront relus a la tranche suivante, et leur
     presence compte dans file.restantes, donc dans la decision de continuer. */
  for (const c of echecs) file.remettre(c);
  explo.file = file.serialiser();
  /* Une tranche a AVANCE des qu'elle a consomme des pages, meme si aucune n'a
     franchi la lecture IA : quarante pages minces ecartees d'affilee sont un
     site qui repond, pas une liaison morte. */
  explo.tranchesVides = traitees > 0 ? 0 : (explo.tranchesVides || 0) + 1;

  /* L'abondance declenche d'abord le REPECHAGE : les intitules restants sont
     relus une derniere fois, les operations majeures manifestes sont gardees
     seules en file, et une tranche de plus les lit avant la fermeture. */
  if (assezDeMatiere() && !explo.repechageFait) {
    explo.repechageFait = true;
    const restantes = FileExploration.restaurer(explo.file);
    // Les liens decouverts pas encore tries font partie de ce qui reste
    const candidates = [...restantes.candidates.values(), ...(explo.aTrier || [])];
    explo.aTrier = [];
    const enOr = await repecherLesTitresEnOr(commune.nom, candidates);
    if (enOr.length) {
      /* La file du repechage prend l'hote de l'etage en cours : pendant
         l'etage intercommunal, une file a l'hote de la mairie refusait les
         pages repechees, qui ne sont pas sur son site. */
      const garde = new FileExploration({ hote: hoteEtage });
      garde.vues = restantes.vues;
      for (const l of enOr) garde.ajouter(l.url, l.label, 3);
      explo.file = garde.serialiser();
      // Le budget de matiere est leve d'autant : ces pages doivent etre lues
      explo.repeches = enOr.length;
      console.log(`[demo-generate] repechage : ${enOr.length} intitule(s) en or sur ${candidates.length} mis de cote`);
      step('ai1', 'done', 'Lecture en cours', `assez de matière, ${enOr.length} page(s) majeure(s) repêchée(s) avant fermeture`);
      state.__continue = true;
      return state;
    }
    explo.file = new FileExploration({ hote: hoteEtage }).serialiser();
  }

  /* Site de la commune epuise sans abondance (file vide et aucun lien en
     attente de tri) : c'est le moment de lire ses documents. Un seul
     jugement, sur le grand modele, avec la date du jour et la liste de ce que
     le site a deja livre : c'est lui qui decide si des documents valent
     encore d'etre lus, et lesquels. */
  if (!file.restantes && !explo.aTrier.length && !etageEpci && !explo.docsChoisis && !assezDeMatiere()
    && explo.tours < EXPLO_TOURS_MAX && (explo.docsVus || []).length) {
    explo.docsChoisis = true;
    const choisis = await choisirLesDocumentsALire(commune, explo.docsVus, explo.bruts.map((b) => b.title));
    explo.docsVus = [];
    const suite = FileExploration.restaurer(explo.file);
    let ajoutes = 0;
    for (const d of choisis) if (suite.ajouter(d.url, d.label, PRIORITE.forte + 1, { document: true })) ajoutes++;
    if (ajoutes) {
      explo.file = suite.serialiser();
      console.log(`[demo-generate] documents : ${ajoutes} PDF a lire sur le site de ${commune.nom}`);
      step('ai1', 'done', 'Lecture en cours', `site parcouru, lecture de ${ajoutes} document(s) officiel(s) : procès-verbaux, bulletins, dossiers`);
      state.__continue = true;
      return state;
    }
  }

  // Le site n'est parcouru que si la file ET les liens en attente de tri sont vides
  let fini = (!file.restantes && !explo.aTrier.length)
    || explo.pagesLues >= EXPLO_PAGES_MAX
    || explo.tours >= EXPLO_TOURS_MAX
    || explo.tranchesVides >= TRANCHES_VIDES_MAX
    || (assezDeMatiere() && explo.repechageFait);

  /* BASCULE VERS L'INTERCOMMUNALITE. Le site de la commune est epuise et le
     budget de matiere n'est pas atteint : les pages du site intercommunal qui
     NOMMENT la commune prennent la suite, avec leur propre gabarit. */
  if (fini && !etageEpci && !explo.etageEpciFait
    && !assezDeMatiere()
    && explo.tranchesVides < TRANCHES_VIDES_MAX
    && state.epci?.candidates?.length) {
    explo.etageEpciFait = true;
    explo.etage = 'epci';
    explo.echantillons = [];
    const suite = new FileExploration({ hote: state.epci.host, plafond: 80 });
    for (const l of state.epci.candidates) suite.ajouter(l.url, l.label, 0);
    explo.file = suite.serialiser();
    state.epci.candidates = [];
    console.log(`[demo-generate] etage intercommunal : ${suite.restantes} page(s) de ${state.epci.host} a lire pour ${commune.nom}`);
    step('ai1', 'done', 'Lecture en cours', `${state.mairie?.bloque ? 'site de la commune illisible par un robot' : 'site de la commune épuisé'}, lecture de ${state.epci.host} (${suite.restantes} page(s) nommant la commune)`);
    state.__continue = true;
    return state;
  }
  fini = fini && (etageEpci || explo.etageEpciFait || !state.epci?.candidates?.length || assezDeMatiere() || explo.tranchesVides >= TRANCHES_VIDES_MAX);
  if (!fini) {
    step('ai1', 'done', 'Lecture en cours', `${explo.pagesLues} page(s) lue(s), ${explo.bruts.length} projet(s) repéré(s)`);
    state.__continue = true;
    return state;
  }
  delete state.__continue;

  const motif = !file.restantes ? 'site entièrement parcouru'
    : assezDeMatiere() ? 'assez de matière réunie'
      : explo.tranchesVides >= TRANCHES_VIDES_MAX ? 'lectures en échec répété'
        : explo.pagesLues >= EXPLO_PAGES_MAX ? 'plafond de pages atteint'
          : 'budget de temps atteint';
  console.log(`[demo-generate] exploration ${commune.nom} : ${explo.pagesLues} pages lues, ${explo.bruts.length} projets bruts, ${file.restantes} candidates non ouvertes (${motif}, ${explo.tours} tranche(s))`);
  step('ai1', 'done', 'Site de la mairie dépouillé',
    `${explo.pagesLues} page(s) lue(s) une par une, ${explo.bruts.length} projet(s) repéré(s)`);
  state.stats.pages_lues = explo.pagesLues;
  state.stats.motif_arret = motif;
  /* Le site a livre ce qu'il avait. La derniere tranche de lecture est
     enregistree AVANT l'analyse : le 17/11/2026 a Montbrison, elle partait
     dans la meme invocation que les avis de marches et le rapprochement, le
     tout depassait les 60 s, et chaque reprise relisait les memes trente
     pages pour se faire couper au meme endroit. */
  explo.lectureFinie = true;
  ctx.sauver?.();
  // Cette invocation a deja lu : l'analyse n'y part que si le temps restant le permet
  return coreAi(send, step, state, { ...ctx, dejaOccupee: true });
}
