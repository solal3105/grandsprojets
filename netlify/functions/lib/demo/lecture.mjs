/* ============================================================================
   LA LECTURE DES PAGES ET DES PDF

   Le tri des liens d'une page, le choix des documents à ouvrir, puis la
   lecture d'une page ou d'un PDF par le modèle, qui en relève les projets
   avec leurs citations.
   ============================================================================ */

import { GABARIT_RESTE_MIN } from '../demo-exploration.mjs';
import { OPENAI_MODEL_LIGHT, openAIStructured } from './openai.mjs';
import { CHAMPS_PROJET, CHAMPS_PROJET_REQUIS, PDF_OCTETS_MAX, PDF_PAR_PAGE_MAX } from './reglages.mjs';
import { fetchCapped, UA } from './reseau.mjs';
import { inChunks } from './texte.mjs';

// Extrait de source transmis au redacteur pour chaque projet : sans lui, les
// puces "concretes" des articles etaient integralement inventees.
export const SOURCE_EXCERPT_CHARS = 1800;
/* LECTURE des PDF de la mairie. Une petite commune ne decrit souvent ses
   projets que dans les proces-verbaux du conseil et son bulletin : mesure sur
   faugeres34.fr, aucune page du site ne parle de la rehabilitation de l'ancienne
   mairie, de la borne de recharge ni de la centrale solaire, que les PV de 2025
   et 2026 detaillent avec leur plan de financement. Quand le site est epuise
   sans avoir reuni assez de matiere, UN jugement choisit parmi tous les PDF
   croises ceux qui valent d'etre lus ; ils entrent en file comme des pages, et
   leur texte est lu par tranches. Bornes : nombre de documents, poids du
   fichier, nombre de tranches. Une ville dont le site suffit ne lit aucun PDF. */
const PDF_LUS_MAX = 12;
const PDF_TRANCHES_MAX = 4;

/* LECTURE D'UNE PAGE : le cœur du nouveau modèle.

   Une page, un appel, deux questions posées ensemble : que décrit-elle, et où
   mène-t-elle. On ne demande plus à l'IA de dépouiller d'un coup l'équivalent
   d'un livre de cent cinquante pages, exercice où elle rate le milieu ; on lui
   soumet une page à la fois, ce qu'elle traite sans marge d'erreur.
   L'adresse du projet n'est pas demandée : c'est celle de la page lue, et la
   faire recopier par le modèle ne produisait que des approximations. */
const PAGE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    projets: {
      type: 'array',
      maxItems: 12,
      description: 'Projets d\'aménagement décrits par CETTE page. Tableau vide si la page n\'en décrit aucun, ce qui est le cas le plus fréquent.',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: CHAMPS_PROJET,
        required: CHAMPS_PROJET_REQUIS,
      },
    },
    liens: {
      type: 'array',
      maxItems: 25,
      description: 'Index des liens de cette page qui mènent vraisemblablement à la description d\'une opération d\'aménagement. Tableau vide si aucun.',
      items: { type: 'integer' },
    },
    documents: {
      type: 'array',
      maxItems: 8,
      description: 'Index des documents PDF de cette page qui sont le dossier d\'une opération d\'aménagement : dossier de concertation, notice d\'enquête publique, plan-guide, planning de travaux, délibération portant sur une opération. Tableau vide si aucun, ce qui est le cas le plus fréquent.',
      items: { type: 'integer' },
    },
    interet: {
      type: 'string',
      enum: ['forte', 'moyenne', 'nulle'],
      description: 'Cette page appartient-elle à une rubrique qui parle d\'aménagement du territoire ? "forte" pour une page de projet ou son sommaire, "nulle" pour une page de service, d\'état civil ou de vie associative.',
    },
  },
  required: ['projets', 'liens', 'documents', 'interet'],
};

/* ─── EXPLORATION : lire une page, en tirer des projets et la suite du chemin ───

   Consigne délibérément courte. Elle part à chaque page, donc chaque mot y est
   payé autant de fois qu'il y a de pages ; et il n'y a plus besoin des longues
   mises en garde de l'ancien dépouillement, qui existaient parce qu'un corpus
   énorme faisait lâcher les règles énoncées trop loin du point de génération. */
const PAGE_TEXTE_LU_MAX = 9000;
export const PAGE_LIENS_SOUMIS = 60;

function consignePage(communeNom, cadre = 'mairie') {
  const entete = cadre === 'presse'
    ? `Tu dépouilles UN article de presse en ligne pour y trouver les projets d'aménagement, de travaux ou d'équipement CONCRETS et PHYSIQUES situés dans la commune de ${communeNom}.

L'article peut couvrir plusieurs communes ou toute une agglomération : ne retiens QUE les opérations situées à ${communeNom}. La presse rapporte aussi des intentions, des polémiques et des promesses : ne retiens que les opérations DÉCIDÉES, financées ou engagées, jamais une piste à l'étude ni une promesse de campagne.`
    : cadre === 'officiel'
      ? `Tu dépouilles UNE page publiée par un organisme public autre que la commune (Région, Département, intercommunalité, syndicat, aménageur public, autorité environnementale, préfecture, gestionnaire de transport) pour y trouver les projets d'aménagement, de travaux ou d'équipement CONCRETS et PHYSIQUES situés dans la commune de ${communeNom}.

La page peut couvrir un territoire plus large : ne retiens QUE les opérations situées à ${communeNom}, et seulement celles qui sont DÉCIDÉES, financées ou engagées, jamais une piste à l'étude.`
    : cadre === 'document'
      ? `Tu dépouilles un document PDF publié par la commune de ${communeNom} (procès-verbal du conseil municipal, bulletin municipal, dossier de projet...) pour y trouver les projets d'aménagement, de travaux ou d'équipement CONCRETS et PHYSIQUES qui concernent cette commune. Une délibération qui approuve des travaux, leur plan de financement ou une demande de subvention pour une opération précise décrit un projet. Ne retiens QUE ce qui se construit, se rénove ou s'aménage à un endroit que le document nomme (une rue, un bâtiment, un lieu-dit, un quartier) : un acte purement juridique ou financier n'est pas un projet, même s'il porte sur un terrain. Une acquisition ou une cession de parcelle, un avenant à un contrat ou à une concession, une convention, une servitude, un périmètre de protection, une garantie d'emprunt, un tarif, une décision de personnel ou une subvention à une association ne se retiennent pas.`
      : `Tu dépouilles UNE page du site officiel de ${communeNom} pour y trouver les projets d'aménagement, de travaux ou d'équipement CONCRETS et PHYSIQUES qui concernent cette commune.`;
  return `${entete}

Retiens un projet UNIQUEMENT si cette page le décrit vraiment, et si tu peux en recopier une phrase mot pour mot. Une simple mention en passant, un lien de menu ou un titre de rubrique ne sont pas une description : dans ce cas, rends une liste vide, ce qui est le cas le plus fréquent et ne pose aucun problème.

Un projet est une OPÉRATION : une construction, une rénovation, une extension, une requalification, annoncée, en cours ou récemment livrée. La page de présentation d'un équipement qui existe déjà - ses horaires, ses tarifs, sa réservation, son fonctionnement - n'est PAS un projet, même si l'équipement est photogénique.

Écarte ce qui n'est pas un aménagement du territoire : raccordement d'un concessionnaire de réseau (électricité, gaz, fibre), entretien courant, contrat de service, achat de matériel, événement, élection, fait divers. Écarte aussi les projets situés dans une AUTRE commune.

Si la page est une TRIBUNE ou l'expression d'un groupe politique, ne retiens RIEN : ce qu'un groupe réclame ou conteste n'est pas une opération attestée par la commune.

Une page peut décrire plusieurs opérations distinctes : un parking, une résidence, un équipement et une voie réaménagée sont des projets différents, même dans le même quartier.

Pour les LIENS : indique ceux qui mènent vraisemblablement à la description d'une opération, en jugeant sur leur intitulé. Ce sont eux qui guideront la suite de l'exploration, alors ne retiens ni les menus, ni les démarches administratives, ni les pages d'élus ou d'instances.

Pour les DOCUMENTS : la page porte parfois des fichiers PDF, donnés avec leur intitulé et leur nom de fichier. Retiens uniquement ceux qui constituent le dossier d'une opération que TU VIENS DE RETENIR sur cette page : dossier de concertation, notice d'enquête publique, plan-guide, planning de travaux, délibération qui porte sur l'opération. Si tu n'as retenu aucun projet, ne retiens aucun document. Un site de mairie publie surtout des documents de la vie courante - dossier d'inscription, formulaire de subvention, compte rendu de conseil, débat d'orientation budgétaire, bulletin municipal, règlement, tarifs, menus - et aucun d'eux n'est le dossier d'une opération : dans le doute, ne retiens rien.`;
}

/* ─── TRI DE MASSE des adresses candidates ───

   Il ECARTE l'evident, il ne choisit pas les meilleures. La nuance est tout :
   sur trois cent vingt intitules, personne ne se trompe en refusant « etat
   civil », « menus de la cantine » ou « recensement citoyen », alors que
   deviner laquelle des deux cents pages restantes decrit un chantier est
   impossible sans l'ouvrir. L'ancienne selection faisait ce pari, en retenait
   trente, et se trompait : sur Lyon, la seule rubrique que l'accueil offrait
   etait de la gouvernance.

   Ce qui survit au tri est ouvert INTEGRALEMENT. Ce tri n'existe donc que pour
   ne pas payer la lecture de pages dont l'intitule dit deja qu'elles n'ont
   rien a voir avec l'amenagement du territoire.

   Les ACTUALITES se jugent desormais sur leur intitule comme le reste. Les
   proteger toutes faisait ouvrir l'agenda entier : mesure le 10/11/2026 sur
   saintgenislaval.fr, 75 actualites lues (« samedi yoga », « concours de
   petanque », « octobre rose »...) pour une seule operation de reference, la
   chapelle de Beaunant, dont l'intitule annonce les travaux. Rejoue sur les
   candidates reelles des quatre communes du banc, le nouveau tri ecarte 290
   des 523 pages que l'ancien faisait lire, dont 273 n'avaient rien donne, et
   chaque projet de reference garde au moins une page qui le decrit. Une
   version plus severe (qui ecartait aussi la presentation des services)
   perdait le reamenagement du centre de Saint-Genis-Laval, decrit sur la seule
   page « vehicule et stationnement » : elle n'a pas ete gardee. Le numero du
   magazine municipal reste un sommaire : sur vienne.fr, l'article sur
   l'ecole Jean Moulin n'est atteint que depuis la page du numero 196. La
   page du budget aussi : celle de ville-noyal-chatillon.fr est la seule a
   decrire les travaux de l'ecole du Chat Perche, celle de vienne.fr en
   decrit six dont l'avenue du General Leclerc.

   Le tri rend aussi les intitules qui annoncent A EUX SEULS une operation : ils
   passent en tete de la file. Sur ce meme rejeu, 97 de ces 120 pages ont donne
   un projet, contre 27 des 113 autres pages gardees. */
const TRI_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ecarter: {
      type: 'array',
      description: "Index des pages dont l'intitulé montre qu'elles ne décriront jamais une opération d'aménagement.",
      items: { type: 'integer' },
    },
    operations: {
      type: 'array',
      description: "Index des pages gardées dont l'intitulé annonce à lui seul une opération précise, ou qui recensent les projets ou les travaux de la commune.",
      items: { type: 'integer' },
    },
  },
  required: ['ecarter', 'operations'],
};
const TRI_LOT_MAX = 150;

/* Une rubrique de PREMIER NIVEAU est un carrefour, pas une destination.
   Mesure sur Ploudalmezeau : le tri a ecarte « mairie » sur son intitule, alors
   que les fiches de projets de cette commune vivent sous
   /mairie/conseil-municipal/projets/. Le sitemap a sauve la mise cette fois-la,
   mais sur une commune sans sitemap, refuser le carrefour coupe l'acces a toute
   une branche du site. On ne juge donc jamais ces pages sur leur nom : elles
   sont peu nombreuses, et ce sont elles qui ouvrent le reste. */
export function estUnCarrefour(url) {
  try {
    return new URL(url).pathname.split('/').filter(Boolean).length <= 1;
  } catch { return false; }
}

// Au-dela, les pages racines ne sont pas des carrefours : le site est PLAT.
export const CARREFOURS_MAX = 20;

/* `hierarchique` : la nature du site, deja etablie sur la liste complete des
   candidates. Les liens decouverts en cours de lecture arrivent par petits
   paquets, ou quelques pages racines ne disent rien de la structure du site :
   sur vienne.fr, les actualites vivent a la racine, et un paquet de dix
   d'entre elles aurait passe pour dix carrefours a proteger. Avec ce
   parametre, un petit paquet est trie lui aussi. */
export async function ecarterLesHorsSujet(communeNom, liens, { hierarchique } = {}) {
  if (!liens.length) return liens;
  if (hierarchique === undefined && liens.length <= TRI_LOT_MAX / 4) return liens;
  /* La protection des carrefours ne vaut que sur un site HIERARCHIQUE, ou les
     pages racines sont une poignee de rubriques qui ouvrent le reste. Mesure
     sur mairie-vannes.fr : toutes les pages y sont a la racine, et proteger
     « la racine » revenait a exempter le site entier du tri - 7 adresses
     ecartees sur 280, puis 267 lectures dont une bonne moitie pour rien. */
  const racines = liens.filter((l) => estUnCarrefour(l.url));
  const siteHierarchique = hierarchique ?? racines.length <= CARREFOURS_MAX;
  const carrefours = siteHierarchique ? racines : [];
  const aTrier = siteHierarchique ? liens.filter((l) => !estUnCarrefour(l.url)) : liens;
  const lots = [];
  for (let i = 0; i < aTrier.length; i += TRI_LOT_MAX) lots.push(aTrier.slice(i, i + TRI_LOT_MAX));

  const system = `Tu prepares le recensement des operations d'amenagement de la commune de ${communeNom} a partir de son site officiel : constructions, renovations, extensions, requalifications de voies ou de places, equipements publics, quartiers en projet. Chaque page que tu ne rejettes pas sera ouverte et lue, et chaque lecture se paie en temps et en argent. Tu rends deux listes.

ECARTER : les pages dont l'intitule montre qu'elles ne decriront jamais une telle operation. Demarches administratives, etat civil, inscriptions scolaires, menus de cantine, agenda culturel, vie associative, sport et loisirs, annuaire, contacts, recrutement, mentions legales, elus et instances (adjoints, commissions, groupes politiques, organigramme), pages de compte ou de connexion, articles de vie quotidienne sans rapport avec un chantier.

N'ecarte PAS les pages qui publient les proces-verbaux ou comptes rendus du conseil municipal, le bulletin municipal ou les deliberations : leurs documents seront lus, et dans une petite commune ce sont souvent les seuls a decrire les projets.

Une ACTUALITE se juge sur son intitule, comme les autres pages. Ecarte celle qui annonce un evenement ou une animation (concert, spectacle, exposition, atelier, fete, foire, braderie, vide-grenier, sortie, seance sportive, concours), une ceremonie ou une commemoration, une collecte, une campagne de prevention ou de sante, une alerte meteo, une permanence, un appel a candidatures, une election, un portrait, une information pratique sans rapport avec un chantier. Garde celle dont l'intitule parle ou peut parler d'un chantier, de travaux, d'une voie, d'un batiment, d'un equipement, d'un parc, d'un quartier, d'un projet, d'une inauguration, d'une pose de premiere pierre, d'une reunion publique ou d'une concertation, et garde aussi celle dont l'intitule est trop vague pour savoir.

N'ecarte jamais un sommaire (un numero du magazine ou du bulletin municipal en est un : il renvoie vers ses articles), une rubrique de travaux, d'urbanisme, de cadre de vie ou de projets, ni une page de budget ou de finances de la commune (elle detaille souvent les investissements de l'annee), ni une RUBRIQUE au chemin court et a l'intitule general (« mairie », « ma ville », « vivre ici ») : ce sont des carrefours qui menent ailleurs. Le patrimoine bati fait partie de l'amenagement des qu'il est question de le restaurer : n'ecarte une page de patrimoine que si elle raconte l'histoire ou la legende d'un lieu. Dans le doute, garde : une page ecartee a tort fait disparaitre un projet de la carte.

OPERATIONS : parmi les pages que tu gardes, celles dont l'intitule annonce a lui seul une operation precise (un chantier, des travaux sur un lieu nomme, la construction, la renovation ou l'amenagement de quelque chose, un projet nomme, l'inauguration d'un equipement) ou une rubrique qui recense les projets ou les travaux de la commune. Elles seront lues en premier. Une page au titre vague n'y va pas, elle reste simplement gardee.`;

  const parLot = await inChunks(lots, 4, async (lot) => {
    try {
      const user = JSON.stringify(lot.map((l, i) => ({ index: i, intitule: l.label, chemin: l.url.replace(/^https?:\/\/[^/]+/, '') })), null, 0);
      const out = await openAIStructured(
        [{ role: 'system', content: system }, { role: 'user', content: user }],
        /* Le tri reste sur le GRAND modele : c'est un jugement, pas une
           extraction. Mesure sur Vannes : le modele leger n'ecarte que 9
           adresses sur 280 la ou le grand en ecarte 189, et chaque adresse
           gardee a tort se paie ensuite en lecture. Le tri ne coute que
           quelques appels par generation, l'economie serait fausse. */
        'tri_liens', TRI_SCHEMA, 2000, 60000, 0.1
      );
      const valides = (liste) => new Set((liste || []).filter((i) => Number.isInteger(i) && i >= 0 && i < lot.length));
      const ecartes = valides(out.ecarter);
      const operations = valides(out.operations);
      if (process.env.DEMO_DUMP) {
        // Ce que le tri refuse d'ouvrir. Sans cette trace, on ne peut ni
        // verifier qu'il ecarte bien, ni voir ce qu'il jette a tort.
        for (const i of ecartes) console.log(`[demo-tri] ECARTE : ${lot[i].label} (${lot[i].url.replace(/^https?:\/\/[^/]+/, '')})`);
      }
      /* Une page a la fois ecartee et designee comme operation est gardee : le
         doute profite a la lecture, comme partout dans ce tri. */
      return lot.filter((_, i) => !ecartes.has(i) || operations.has(i))
        .map((l) => (operations.has(lot.indexOf(l)) ? { ...l, operation: true } : l));
    } catch (e) {
      // Sans tri, on ouvre tout : c'est plus cher, jamais moins bon.
      console.warn(`[demo-generate] tri des liens indisponible, tout est ouvert :: ${e?.message}`);
      return lot;
    }
  });
  const gardees = [...carrefours, ...parLot.flat()];
  gardees.siteHierarchique = siteHierarchique;
  return gardees;
}

/* Extrait de page centre sur une citation. Sans citation retrouvee, le debut
   de la page fait l'affaire : c'est la ou un CMS place le chapeau. */
function extraitAutourDe(texte, citation) {
  const t = String(texte || '');
  const at = citation ? t.indexOf(String(citation).slice(0, 40)) : -1;
  const from = at > 0 ? Math.max(0, at - 600) : 0;
  return t.slice(from, from + SOURCE_EXCERPT_CHARS).trim();
}

/* Nom du fichier d'une adresse. Un lien de telechargement s'intitule souvent
   « Telecharger » ou « PDF », et c'est alors le nom du fichier qui porte le
   sens : sans lui, le jugement se ferait sur un mot vide. */
export function nomDeFichier(u) {
  try {
    const chemin = decodeURIComponent(new URL(u).pathname);
    return chemin.slice(chemin.lastIndexOf('/') + 1);
  } catch { return ''; }
}

const DOCS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    lire: { type: 'array', maxItems: PDF_LUS_MAX, items: { type: 'integer' }, description: 'Index des documents à lire, du plus utile au moins utile.' },
  },
  required: ['lire'],
};

/* Parmi tous les PDF croises sur le site, lesquels lire pour connaitre les
   projets de la commune ? Jugement confie au grand modele : c'est un tri sur
   des intitules et des noms de fichiers dates, une seule fois par generation. */
export async function choisirLesDocumentsALire(commune, docs, dejaTrouves = []) {
  if (!docs.length) return [];
  try {
    const aujourdhui = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    const system = `Nous sommes le ${aujourdhui}. Voici les documents PDF publiés sur le site officiel de ${commune.nom}, chacun avec son intitulé, son nom de fichier et la page qui le présente. On va lire en entier ceux que tu désignes pour y trouver les projets d'aménagement, de travaux ou d'équipement de la commune.

Désigne les documents qui racontent ce que la commune décide et construit EN CE MOMENT : procès-verbaux et comptes rendus du conseil municipal, bulletins et magazines municipaux, dossiers de présentation, de concertation ou d'enquête publique d'un projet. Ne retiens que les plus récents, datés des deux dernières années d'après leur intitulé ou leur nom de fichier, les plus récents d'abord, ${PDF_LUS_MAX} au plus.

Tu reçois aussi la liste des projets que les pages du site ont déjà permis de repérer. Si elle est courte, les procès-verbaux du conseil sont souvent la seule source : désigne-les largement. Si elle est déjà longue, ne désigne que les documents qui apporteront des opérations absentes de cette liste ou le dossier complet d'une opération qui y figure (bulletin municipal récent, dossier de création ou de concertation, étude) : une décision ou une délibération isolée, une liste de délibérations, un procès-verbal de plus n'apprendront rien, ne les désigne pas.

Ne désigne jamais un règlement, un formulaire, un document d'urbanisme réglementaire (PLU, zonage, servitudes, annexes sanitaires), un arrêté de circulation, un tarif, un menu, un document budgétaire sans description de projets. Si rien ne convient, rends une liste vide.`;
    const user = `PROJETS DÉJÀ REPÉRÉS SUR LE SITE (${dejaTrouves.length}) :
${dejaTrouves.slice(0, 120).map((t) => `- ${t}`).join('\n') || '(aucun)'}

DOCUMENTS :
${docs.map((d, i) => `${i}. ${d.label || '(sans intitulé)'} [fichier : ${nomDeFichier(d.url)}] (page : ${d.page || '?'})`).join('\n')}`;
    const out = await openAIStructured([{ role: 'system', content: system }, { role: 'user', content: user }],
      'documents_a_lire', DOCS_SCHEMA, 400, 40000, 0.1);
    return [...new Set(out.lire || [])].filter((i) => Number.isInteger(i) && i >= 0 && i < docs.length).slice(0, PDF_LUS_MAX).map((i) => docs[i]);
  } catch (e) {
    console.warn(`[demo-generate] choix des documents indisponible :: ${e?.message}`);
    return [];
  }
}

/* Texte d'un PDF, ou null s'il est illisible (scan sans texte, fichier trop
   lourd, extraction indisponible). La bibliotheque n'est chargee qu'au premier
   document : une generation sans PDF a lire n'en paie pas le cout. */
async function texteDuPdf(url) {
  const r = await fetchCapped(url, { headers: UA }, 20000, PDF_OCTETS_MAX, true);
  if (!r?.data || r.data.byteLength >= PDF_OCTETS_MAX) return null;
  const octets = new Uint8Array(r.data);
  if (String.fromCharCode(...octets.slice(0, 5)) !== '%PDF-') return null;
  try {
    const { extractText, getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(octets);
    const { text } = await extractText(pdf, { mergePages: true });
    const propre = String(text || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    return propre.length >= GABARIT_RESTE_MIN ? propre : null;
  } catch (e) {
    console.warn(`[demo-generate] PDF illisible : ${url} :: ${e?.message}`);
    return null;
  }
}

/* Lecture d'un PDF par tranches de la taille d'une page : chaque tranche passe
   par la meme lecture qu'une page du site, et les projets s'additionnent. Le
   document devient le dossier des projets qu'il decrit. */
export async function lirePdf(commune, candidate) {
  const texte = await texteDuPdf(candidate.url);
  if (!texte) return null;
  const titre = candidate.label || nomDeFichier(candidate.url);
  const tranches = [];
  for (let i = 0; i < texte.length && tranches.length < PDF_TRANCHES_MAX; i += PAGE_TEXTE_LU_MAX) {
    tranches.push(texte.slice(i, i + PAGE_TEXTE_LU_MAX));
  }
  const lus = await Promise.all(tranches.map((t, k) => lirePage(commune, {
    url: candidate.url,
    title: tranches.length > 1 ? `${titre} (partie ${k + 1} sur ${tranches.length})` : titre,
    text: t,
  }, [], 'document').catch(() => ({ projets: [], suivants: [], dossiers: [], interet: 'nulle' }))));
  const projets = lus.flatMap((l) => l.projets);
  // L'extrait a ete pris dans la tranche : on le recentre sur le texte entier
  for (const p of projets) p.page_excerpt = extraitAutourDe(texte, p.evidence_quote);
  return {
    projets,
    suivants: [],
    dossiers: projets.length ? [{ url: candidate.url, label: titre, page: candidate.url }] : [],
    interet: lus.some((l) => l.interet === 'forte') ? 'forte' : lus.some((l) => l.interet === 'moyenne') ? 'moyenne' : 'nulle',
    texte,
  };
}

export async function lirePage(commune, page, liens, cadre = 'mairie', documents = []) {
  const listeLiens = liens.slice(0, PAGE_LIENS_SOUMIS);
  const listeDocs = documents.slice(0, PDF_PAR_PAGE_MAX);
  const user = `PAGE : ${page.title || '(sans titre)'}
ADRESSE : ${page.url}

TEXTE DE LA PAGE :
${page.text.slice(0, PAGE_TEXTE_LU_MAX)}

LIENS DE CETTE PAGE :
${listeLiens.length ? listeLiens.map((l, i) => `${i}. ${l.label}`).join('\n') : '(aucun)'}

DOCUMENTS PDF DE CETTE PAGE :
${listeDocs.length ? listeDocs.map((d, i) => `${i}. ${d.label || '(lien sans intitulé)'} [fichier : ${nomDeFichier(d.url)}]`).join('\n') : '(aucun)'}`;

  const out = await openAIStructured(
    [{ role: 'system', content: consignePage(commune.nom, cadre) }, { role: 'user', content: user }],
    /* Deux tentatives, pas cinq : une page perdue sur cent vingt ne coute
       rien, alors que cinq reprises avec recul exponentiel immobilisent une
       place de la vague pendant une demi-minute. C'est l'inverse du gros appel
       d'autrefois, ou tout reposait sur une seule reponse. */
    'lecture_page', PAGE_SCHEMA, 3000, 45000, 0.2, OPENAI_MODEL_LIGHT, 2
  );
  const projets = (out.projets || []).map((p) => ({
    ...p,
    // L'adresse de la source est celle de la page lue, jamais une recopie
    source_url: page.url,
    origine: 'commune',
    sources: [{ url: page.url, type: 'mairie' }],
    /* Un extrait de la page, centre sur la citation quand on la retrouve. Il
       sert deux fois : de matiere a l'article, et de repli au geocodage, car
       les pages citent souvent la voie en toutes lettres la ou le modele
       nomme le secteur (« ancienne gare » se geocode mal, « rue de Kerjolys »
       parfaitement). */
    page_excerpt: extraitAutourDe(page.text, p.evidence_quote),
  }));
  const suivants = [...new Set(out.liens || [])]
    .filter((i) => Number.isInteger(i) && i >= 0 && i < listeLiens.length)
    .map((i) => listeLiens[i]);
  /* Les documents retenus portent l'adresse de LEUR page : c'est ce
     rattachement qui permet, a la redaction, de ne proposer a un projet que les
     dossiers trouves la ou il est decrit, au lieu du tas de tout le site.

     Une page qui ne decrit AUCUNE operation n'a donc aucun dossier a rendre :
     son document ne pourrait etre rattache a rien, et il ne ferait que defiler
     a l'ecran comme une trouvaille. Mesure sur la page « rapports et plans » de
     Saint-Nazaire, ou trois plans de prevention du bruit etaient retenus sans
     qu'aucun projet n'y soit decrit. */
  const dossiers = !projets.length ? [] : [...new Set(out.documents || [])]
    .filter((i) => Number.isInteger(i) && i >= 0 && i < listeDocs.length)
    .map((i) => ({ url: listeDocs[i].url, label: listeDocs[i].label || nomDeFichier(listeDocs[i].url), page: page.url }));
  return { projets, suivants, dossiers, interet: out.interet || 'moyenne' };
}
