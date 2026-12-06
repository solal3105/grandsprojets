/* ============================================================================
   LES AVIS, LE RAPPROCHEMENT ET LA DATATION

   Les avis de marchés dépouillés, les descriptions d'une même opération
   fondues par le modèle, et la date des pages qui les attestent.
   ============================================================================ */

import { estUnPdf, fondre, normaliserUrl } from '../demo-exploration.mjs';
import { EcheanceAtteinte, OPENAI_MODEL, openAIStructured } from './openai.mjs';
import { CHAMPS_PROJET, CHAMPS_PROJET_REQUIS } from './reglages.mjs';
import { lireSource } from './sources-projet.mjs';
import { inChunks } from './texte.mjs';

/* Depouillement des AVIS DE MARCHES.

   Ils forment une liste compacte, une notice par avis : ils ne posent donc pas
   le probleme de volume qui a impose la lecture page par page, et un seul appel
   suffit. Ils gardent leur statut de complement : la fusion leur donnera leur
   place aupres des projets deja reperes sur le site de la commune, et
   l'arbitrage decidera ensuite lesquels meritent une fiche a eux seuls. */
const AVIS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    projets: {
      type: 'array',
      maxItems: 40,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: { ...CHAMPS_PROJET, source_url: { type: 'string', description: "L'adresse de l'avis, recopiee telle quelle depuis la ligne correspondante." } },
        required: [...CHAMPS_PROJET_REQUIS, 'source_url'],
      },
    },
  },
  required: ['projets'],
};

export async function depouillerLesAvis(commune, boamp, echeance = Infinity) {
  if (!boamp.length) return [];
  const system = `Tu depouilles des avis de marches publics de travaux passes par ou pour la commune de ${commune.nom}. Pour chaque avis qui correspond a un amenagement PHYSIQUE et LOCALISABLE du territoire, rends un projet.

Ecarte l'entretien courant, les contrats de service, les achats de materiel et les interventions de concessionnaires de reseau. Le champ « Lieu d'execution » d'un avis EST l'adresse officielle du chantier : recopie-la dans address, en retirant le code postal et le nom de la commune. La date est celle de PARUTION de l'avis, ce n'est ni un debut ni une fin de chantier : ne la presente jamais comme un calendrier.

La citation doit etre recopiee mot pour mot depuis l'objet ou la description de l'avis.`;
  const user = boamp.map((b) => [
    `[${b.link}] ${b.nature || 'Avis'} paru le ${b.date} | maitre d'ouvrage : ${b.acheteur || 'non precise'}`,
    `  Objet : ${b.title}`,
    b.lieu ? `  Lieu d'execution : ${b.lieu}` : '',
    b.description ? `  Description : ${b.description}` : '',
    b.lots?.length ? `  Lots : ${b.lots.join(' ; ')}` : '',
  ].filter(Boolean).join('\n')).join('\n\n');

  try {
    const out = await openAIStructured(
      [{ role: 'system', content: system }, { role: 'user', content: `AVIS :\n\n${user}` }],
      'avis_marches', AVIS_SCHEMA, 8000, 90000, 0.2, OPENAI_MODEL, 5, {}, echeance
    );
    const parLien = new Map(boamp.map((b) => [b.link, b]));
    return (out.projets || []).map((p) => ({
      ...p,
      origine: 'marche',
      marcheDate: parLien.get(p.source_url)?.date || '',
      sources: [{ url: p.source_url, type: 'marche' }],
    }));
  } catch (e) {
    if (e instanceof EcheanceAtteinte) throw e;
    console.warn(`[demo-generate] depouillement des avis impossible :: ${e?.message}`);
    return [];
  }
}

/* RAPPROCHEMENT ET VÉRIFICATION, en un seul jugement sur le fond.

   La lecture page par page décrit la même opération autant de fois qu'elle a
   de pages : la rubrique des projets, l'actualité qui annonce le chantier,
   l'arrêté de circulation, le plan de financement, l'avis de marché,
   l'inauguration. Elle laisse aussi passer ce qui n'a rien à faire sur une
   carte de projets (une antenne relais d'opérateur, un élagage, un projet de
   la commune voisine).

   Ces deux questions étaient traitées à part et sur les seuls titres : un tri
   lexical (mots communs, liste de mots sans caractère), un arbitrage des paires
   en doute, puis un contrôle des « résidus ». Mesure sur Vienne : 101
   descriptions donnaient 205 paires en doute, et la requalification de la
   place de l'Hôtel de Ville, lue sur trois pages, a été fondue dans la place
   François Mitterrand puis écartée. À Noyal, « Les Robinsons » et
   « Construction d'un nouvel accueil de loisirs », le même équipement,
   restaient deux fiches : rien dans les titres ne le disait, tout dans les
   descriptions.

   L'IA reçoit donc toutes les descriptions avec leur lieu, leur adresse, leur
   texte et leur page, et rend en une passe les opérations réelles (leurs
   membres, leur nom, la description qui les présente le mieux) et, pour
   chaque description écartée, sa raison. Le code ne juge rien : il vérifie que
   la réponse couvre chaque description une fois et une seule, puis fond. */
export const RAPPROCHEMENT_MODEL = process.env.DEMO_RAPPROCHEMENT_MODEL || 'gpt-4.1';
/* Descriptions jugées dans un même appel. Au-delà, la liste est découpée en
   lots qui gardent ensemble les descriptions d'une même page, puis les
   opérations des lots sont rapprochées entre elles par le même jugement.
   Mesure sur Vienne : 108 descriptions en un seul appel, toutes rangées (une
   seule rangée deux fois, corrigée), pour 12 000 jetons lus. Le plafond reste
   proche de ce qui a été mesuré : au-delà, rien ne dit encore qu'un appel
   lit aussi bien le milieu de la liste. */
const RAPPROCHEMENT_LOT_MAX = Number(process.env.DEMO_RAPPROCHEMENT_LOT_MAX) || 120;
export const RAISONS_D_ECART = {
  pas_une_operation: 'pas une opération d\'aménagement',
  hors_commune: 'hors de la commune',
  acte_administratif: 'simple acte administratif',
};
const RAPPROCHEMENT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    operations: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          membres: { type: 'array', items: { type: 'integer' }, description: 'Index de TOUTES les descriptions de cette opération.' },
          principal: { type: 'integer', description: 'Index, parmi les membres, de la description qui présente le mieux l\'opération dans son ensemble.' },
          titre: { type: 'string', description: 'Nom de l\'opération.' },
        },
        required: ['membres', 'principal', 'titre'],
      },
    },
    ecartes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          index: { type: 'integer' },
          raison: { type: 'string', enum: Object.keys(RAISONS_D_ECART) },
          precision: { type: 'string', description: 'Quelques mots qui disent ce que c\'est.' },
        },
        required: ['index', 'raison', 'precision'],
      },
    },
  },
  required: ['operations', 'ecartes'],
};

function consigneRapprochement(communeNom) {
  return `Tu prépares la carte des projets d'aménagement de ${communeNom}. La lecture du site de la commune, de celui de son intercommunalité, des avis de marchés publics et de la presse a relevé les descriptions numérotées qui suivent. Une même opération y figure souvent plusieurs fois, parce que plusieurs pages en parlent : la présentation du projet, chaque étape du chantier, ses tranches, son plan de financement, sa concertation, l'arrêté qui ferme la rue pendant les travaux, l'avis de marché, l'inauguration.

Range chaque description, une fois et une seule, soit dans une opération, soit parmi les descriptions écartées.

Une opération est un aménagement physique et durable d'un lieu situé à ${communeNom} : construire, rénover, agrandir, requalifier un bâtiment, une voie, une place, un parc, un équipement ou un quartier, que ce soit annoncé, en cours ou livré récemment. Les petites opérations comptent aussi (une aire de jeux, la réfection d'une rue, une borne de recharge) : sur la carte d'un village, ce sont souvent les seules.

Mets dans la même opération toutes les descriptions du même objet au même endroit, même quand leurs titres ne se ressemblent pas : lis les descriptions, c'est là que tu verras qu'un équipement nommé par son nom propre et « la construction d'un nouvel équipement » près du même groupe scolaire sont la même chose. Un arrêté, un plan de financement, un avis de marché, une étude, un diagnostic, des fouilles, une protection réglementaire ou une concertation qui portent sur une opération de la liste rejoignent cette opération au lieu d'être écartés.

Deux objets distincts restent deux opérations, même voisins, même annoncés sur la même page et dans les mêmes termes : deux opérations qui portent chacune leur nom propre (deux zones d'aménagement, deux places, deux programmes de logements de maîtres d'ouvrage différents), une école et la rue qui la dessert, deux bâtiments d'un même quartier. Ne fonds deux descriptions que si elles désignent manifestement le même objet. Dans le doute, laisse-les séparées : fondre deux opérations en efface une de la carte.

Écarte une description, avec sa raison, seulement quand elle ne décrit aucune opération et ne se rattache à aucune opération de la liste :
- pas_une_operation : un événement, une animation, la présentation d'un équipement qui existe déjà (horaires, fonctionnement), un service, une aide, l'entretien courant (élagage, traitement des arbres, nettoyage), une réparation ponctuelle, ou l'intervention d'un opérateur ou d'un concessionnaire de réseau (antenne relais, électricité, gaz, télécommunications) ;
- hors_commune : l'opération se situe dans une autre commune ;
- acte_administratif : un acte qui ne s'accompagne d'aucun aménagement décrit dans la liste (un changement de stationnement ou de sens de circulation, une procédure ou une protection réglementaire sans travaux).

Donne à chaque opération le nom le plus juste, celui qu'un habitant reconnaît : ce qu'on fait et où, avec le nom propre de l'opération ou de l'équipement quand une description le donne (par exemple « Requalification de la place du Marché » ou « Construction de l'école des Tilleuls »). Une phrase nominale, sans le nom de la commune, sans date, sans tiret long, sans majuscules autres que celles des noms propres et des sigles. Le principal est la description qui présente le mieux l'opération dans son ensemble, de préférence une page de la commune plutôt qu'un avis de marché ou un arrêté.`;
}

/* Les lots gardent ensemble les descriptions d'une même page : une page qui
   décrit trois opérations voisines doit être lue d'un seul tenant pour qu'on
   les distingue. Les pages restent dans l'ordre de la lecture. */
function lotsParPage(projets, taille) {
  const parPage = new Map();
  for (const p of projets) {
    const cle = normaliserUrl(p.source_url);
    if (!parPage.has(cle)) parPage.set(cle, []);
    parPage.get(cle).push(p);
  }
  const lots = [];
  let courant = [];
  for (const groupe of parPage.values()) {
    if (courant.length && courant.length + groupe.length > taille) { lots.push(courant); courant = []; }
    courant.push(...groupe);
  }
  if (courant.length) lots.push(courant);
  return lots;
}

/* Un seul appel sur une liste qui tient dans un lot. La réponse est vérifiée
   avant d'être crue : une description revendiquée deux fois reste dans la
   première opération qui la nomme, une description à la fois rangée et écartée
   reste rangée, et une description oubliée devient une opération à elle seule.
   Dans les trois cas, le biais est de garder : une fiche de trop se voit, une
   fiche perdue ne se voit pas. */
async function jugerLeRapprochement(commune, projets, echeance = Infinity) {
  const liste = projets.map((p, i) => ({
    index: i,
    titre: p.title || '',
    lieu: p.geo_query || p.place || '',
    adresse: p.address || '',
    description: p.description || '',
    page: p.source_url || '',
    ...(p.origine === 'marche' ? { avis_de_marche_du: p.marcheDate || '' } : {}),
    ...(p.origine === 'presse' ? { presse: true } : {}),
  }));
  let out;
  try {
    out = await openAIStructured(
      [{ role: 'system', content: consigneRapprochement(commune.nom) }, { role: 'user', content: JSON.stringify(liste) }],
      'rapprochement_operations', RAPPROCHEMENT_SCHEMA, 600 + 60 * projets.length, 150000, 0, RAPPROCHEMENT_MODEL, 3, {}, echeance
    );
  } catch (e) {
    if (e instanceof EcheanceAtteinte) throw e;
    /* Sans jugement, chaque description garde sa fiche : des doublons se
       voient sur la carte, une opération effacée ne se voit pas. */
    console.warn(`[demo-generate] rapprochement indisponible, ${projets.length} description(s) gardees telles quelles :: ${e?.message}`);
    out = { operations: [], ecartes: [] };
  }

  const n = projets.length;
  const range = Array.from({ length: n }, () => false);
  const anomalies = { doubles: 0, oublies: 0, horsListe: 0 };
  const groupes = [];
  for (const op of out.operations || []) {
    const membres = [];
    for (const i of op.membres || []) {
      if (!Number.isInteger(i) || i < 0 || i >= n) { anomalies.horsListe++; continue; }
      if (range[i]) { if (!membres.includes(i)) anomalies.doubles++; continue; }
      range[i] = true;
      membres.push(i);
    }
    if (!membres.length) continue;
    const principal = membres.includes(op.principal) ? op.principal : membres[0];
    groupes.push({ membres: membres.map((i) => projets[i]), principal: projets[principal], titre: String(op.titre || '').trim() });
  }
  const ecartes = [];
  for (const e of out.ecartes || []) {
    const i = e.index;
    if (!Number.isInteger(i) || i < 0 || i >= n) { anomalies.horsListe++; continue; }
    if (range[i]) { anomalies.doubles++; continue; }
    range[i] = true;
    ecartes.push({ projet: projets[i], raison: e.raison, precision: String(e.precision || '').trim() });
  }
  for (let i = 0; i < n; i++) {
    if (range[i]) continue;
    anomalies.oublies++;
    groupes.push({ membres: [projets[i]], principal: projets[i], titre: '' });
  }
  if (anomalies.doubles || anomalies.oublies || anomalies.horsListe) {
    console.warn(`[demo-generate] rapprochement : reponse corrigee sur ${n} descriptions (${anomalies.doubles} rangee(s) deux fois, ${anomalies.oublies} oubliee(s), ${anomalies.horsListe} index hors liste)`);
  }
  /* Chaque opération garde la trace de TOUTES ses descriptions, avec la page
     et la date de chacune : la sélection qui suit juge l'opération sur ce que
     disent ses pages, la plus récente comprise, et non sur la seule description
     retenue par la fusion (la plus longue, souvent la plus ancienne). */
  const lues = (p) => p.descriptions_lues || [{
    titre: p.title || '', description: p.description || '', page: p.source_url || '',
    publiee: p.page_publiee || '', modifiee: p.page_modifiee || '', avis_du: p.marcheDate || '',
  }];
  return {
    projets: groupes.map((g) => ({
      ...fondre(g.membres, { titre: g.titre, principal: g.principal }),
      descriptions_lues: g.membres.flatMap(lues),
    })),
    ecartes,
  };
}

/**
 * Regroupe les descriptions par opération réelle et écarte ce qui n'en est pas.
 * Au-delà d'un lot, chaque lot est jugé à part, puis les opérations obtenues
 * sont rapprochées entre elles : une opération décrite par deux pages tombées
 * dans deux lots différents se retrouve ainsi au second tour.
 * @returns {Promise<{projets: Array<Object>, ecartes: Array<Object>}>}
 */
export async function rapprocherLesDescriptions(commune, projets, echeance = Infinity) {
  if (!projets.length) return { projets: [], ecartes: [] };
  if (projets.length <= RAPPROCHEMENT_LOT_MAX) return jugerLeRapprochement(commune, projets, echeance);
  const lots = lotsParPage(projets, RAPPROCHEMENT_LOT_MAX);
  const resultats = await inChunks(lots, 2, (lot) => jugerLeRapprochement(commune, lot, echeance));
  const operations = resultats.flatMap((r) => r.projets);
  const ecartes = resultats.flatMap((r) => r.ecartes);
  /* Le second tour ne porte que sur des opérations déjà fondues. S'il n'en
     réduit pas le nombre en dessous de la liste de départ, on s'arrête là :
     redécouper la même liste tournerait en rond. */
  if (operations.length >= projets.length) return { projets: operations, ecartes };
  const second = await rapprocherLesDescriptions(commune, operations, echeance);
  return { projets: second.projets, ecartes: [...ecartes, ...second.ecartes] };
}

/* DATES DES PAGES, pour la sélection.

   La lecture relève la date de publication et de mise à jour de chaque page
   qu'elle a en main ; il reste les pages de la presse, et les descriptions
   reprises d'un état enregistré avant ce relevé. Leur page est relue ici, une
   fois (la lecture est partagée avec la rédaction), dans un temps borné : une
   page qui ne répond pas laisse sa description sans date, ce que la sélection
   sait traiter. Les PDF ne sont pas relus : leur date de fichier n'est pas
   celle de leur contenu, qui l'écrit lui-même. */
const DATATION_BUDGET_MS = 10000;
export async function daterLesPages(projets) {
  const aDater = [...new Set(projets
    .filter((p) => !p.page_publiee && !p.page_modifiee && p.origine !== 'marche' && /^https?:\/\//.test(p.source_url || '') && !estUnPdf(p.source_url))
    .map((p) => p.source_url))];
  if (!aDater.length) return;
  const dates = new Map();
  await inChunks(aDater, 8, async (url) => {
    const lu = await Promise.race([lireSource(url), new Promise((ok) => setTimeout(() => ok(null), 8000))]);
    if (lu) dates.set(url, lu);
  }, Date.now() + DATATION_BUDGET_MS);
  for (const p of projets) {
    const lu = dates.get(p.source_url);
    if (lu && !p.page_publiee && !p.page_modifiee) { p.page_publiee = lu.publiee || ''; p.page_modifiee = lu.modifiee || ''; }
  }
}
