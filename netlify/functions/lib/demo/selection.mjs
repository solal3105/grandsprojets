/* ============================================================================
   LA SÉLECTION DES PROJETS

   Le modèle retient les opérations qui font une carte : de vrais projets,
   d'une ampleur notable, encore d'actualité.
   ============================================================================ */

import { fondre, normaliserUrl } from '../demo-exploration.mjs';
import { nomDeFichier } from './lecture.mjs';
import { EcheanceAtteinte, openAIStructured } from './openai.mjs';
import { RAPPROCHEMENT_MODEL } from './rapprochement.mjs';
import { dateIso, dateLisible, inChunks } from './texte.mjs';

/* SÉLECTION DES PROJETS DE LA CARTE.

   Le rapprochement range les descriptions par opération ; il ne dit pas si
   l'opération a sa place sur la carte. Mesure du banc du 10/11/2026 (quatre
   communes, juges stricts) : environ une fiche sur deux était du remplissage.
   Cinq micro-fiches découpées dans une page de petits travaux de l'été 2025 à
   Saint-Genis-Laval (coussins berlinois, fosses d'arbres, un passage piéton),
   des pages de présentation de parcs (un city-stade rénové en 2024, des vignes
   plantées en 2013, un parcours santé de 2022), l'aire d'accueil des gens du
   voyage de Noyal ouverte en 2010, les moulins de Faugères restaurés en 1998.

   L'IA juge donc chaque opération sur trois questions, dans cet ordre : où en
   est-elle aujourd'hui (d'après la plus récente de ses pages, avec sa date),
   quelle est son ampleur à l'échelle de CETTE commune, et un habitant
   l'appellerait-il un projet de sa commune. Le code ne juge rien : il vérifie
   que chaque opération reçoit un verdict, garde celles qui n'en ont pas, et
   classe les gardées par ampleur. Pas de plafond : une ville qui mène trente
   projets réels les montre tous, un village qui en a trois les garde. */
const SELECTION_MODEL = process.env.DEMO_SELECTION_MODEL || RAPPROCHEMENT_MODEL;

/* UNE GRANDE VILLE SE JUGE PAR LOTS.

   Le temps d'un appel croît avec le nombre de verdicts qu'il écrit : 41 s pour
   les 45 opérations de Montbrison (17/11/2026), et la sélection de Lyon (54
   opérations, 18/11/2026) a dépassé les 45 s de son étape, qui repartait
   entière à chaque invocation sans jamais finir. Au-delà de SELECTION_LOT_MAX
   opérations, la liste est donc jugée en lots lancés ensemble : l'étape dure
   le temps d'un lot, quelle que soit la taille de la ville. Chaque lot reçoit
   aussi le titre et le lieu des opérations des autres lots, pour signaler un
   doublon qui serait tombé dans un autre lot. */
const SELECTION_LOT_MAX = Number(process.env.DEMO_SELECTION_LOT_MAX) || 12;
const SELECTION_LOTS_ENSEMBLE = 6;
export const VERDICTS = {
  garder: 'projet de la commune',
  ancienne: 'opération achevée depuis longtemps',
  existant: 'présentation d\'un lieu qui existe',
  entretien: 'entretien ou réparation',
  ponctuelle: 'intervention ponctuelle sans suite',
  proposition: 'proposition sans décision',
  dispositif: 'dispositif ou service, pas un aménagement',
  recapitulatif: 'liste d\'opérations sans aménagement propre',
};
const AMPLEURS = ['structurante', 'notable', 'modeste', 'minime'];
// Les deux premières : ce qui fait une carte, quelle que soit la source qui l'atteste
export const AMPLEURS_MAJEURES = new Set(AMPLEURS.slice(0, 2));
const SELECTION_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    operations: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          index: { type: 'integer' },
          meme_operation_que: { type: 'integer', description: 'Index d\'une AUTRE opération de la liste qui désigne manifestement le même objet au même endroit, ou -1.' },
          derniere_etape: { type: 'string', description: 'La plus récente étape que les descriptions rapportent, avec sa date telle qu\'elles l\'écrivent ou, à défaut, la date de la page ou du document qui la rapporte. Vide si rien n\'est daté.' },
          date_iso: { type: 'string', description: 'La date de cette étape sous la forme AAAA-MM-JJ, AAAA-MM ou AAAA. Vide si elle n\'est pas datée.' },
          etat: { type: 'string', enum: ['a_l_etude', 'annoncee', 'en_travaux', 'livree', 'abandonnee', 'inconnu'], description: 'Où en est l\'opération AUJOURD\'HUI.' },
          achevement_constate: { type: 'boolean', description: 'true si une description dit que l\'opération est achevée, livrée, ouverte ou inaugurée.' },
          suite_annoncee: { type: 'boolean', description: 'true si une description annonce une suite : une tranche, une phase, un équipement de plus.' },
          operation_d_ensemble: { type: 'boolean', description: 'true pour une opération d\'ensemble menée par tranches sur dix ans et plus (zone d\'aménagement, quartier en renouvellement urbain) ; false pour un bâtiment, une voie, une place, un parc.' },
          ampleur: { type: 'string', enum: AMPLEURS },
          /* La justification vient AVANT le verdict : écrite après, elle ne
             faisait que l'habiller ; écrite avant, elle l'oblige à appliquer
             la consigne (l'étape, sa date face aux bornes, la nature de
             l'opération) de la même façon pour toutes. */
          precision: { type: 'string', description: 'Une phrase qui applique la consigne : l\'étape retenue, sa date comparée aux dates repères, la nature de l\'opération.' },
          verdict: { type: 'string', enum: Object.keys(VERDICTS) },
        },
        required: ['index', 'meme_operation_que', 'derniere_etape', 'date_iso', 'etat', 'achevement_constate', 'suite_annoncee', 'operation_d_ensemble', 'ampleur', 'precision', 'verdict'],
      },
    },
  },
  required: ['operations'],
};

function consigneSelection(commune, aujourdhui, parLot = false) {
  const habitants = commune.population ? ` (${commune.population.toLocaleString('fr-FR')} habitants)` : '';
  /* Les bornes sont des dates calculées ici : comparer deux dates est sûr,
     compter des mois ne l'est pas (mesure sur Noyal : des travaux de novembre
     2024 donnés pour « 12 mois » en novembre 2026). */
  const ilYa = (mois) => { const d = new Date(); d.setMonth(d.getMonth() - mois); return d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); };
  const [dixHuit, deux] = [ilYa(18), ilYa(24)];
  return `Nous sommes le ${aujourdhui}. Tu choisis les opérations qui figureront sur la carte des projets de ${commune.nom}${habitants}. Un élu qui ouvre cette carte doit y reconnaître les projets de sa commune : ce qu'un habitant appellerait un projet de sa commune, en préparation, en cours ou tout juste livré. Une carte encombrée d'opérations finies depuis longtemps, de présentations d'équipements ou de petits travaux de quelques jours cache les vrais projets.

Chaque opération t'est donnée avec toutes les descriptions relevées à son sujet, chacune avec sa page et, quand on la connaît, la date de publication de cette page, la date de sa dernière modification, la date de parution de l'avis de marché, et les documents PDF que porte la page (intitulé et adresse). Rends un verdict pour CHACUNE des opérations, de l'index 0 au dernier, sans en sauter aucune. Juge chaque opération dans l'ordre des champs.${parLot ? `

La liste est longue : tu ne juges ici qu'une partie des opérations, celles de « a_juger », chacune sous son index. Rends un verdict pour chacune d'elles, et pour aucune autre. « autres_operations » donne seulement le titre et le lieu des opérations jugées à part : elles ne servent qu'à meme_operation_que.` : ''}

meme_operation_que : le rapprochement qui a formé cette liste laisse parfois le même objet en deux opérations (un équipement nommé par son nom propre et « la construction d'un nouvel équipement » au même endroit). Si une autre opération de la liste désigne manifestement le même objet au même endroit, donne son index ; sinon -1. Deux objets voisins, ou une opération et la rue qui la dessert, restent distincts.

derniere_etape : la plus récente étape que les descriptions rapportent, datée. La date qui compte est celle que la description écrit ; à défaut, la date de publication d'une actualité, ou celle d'un document qui porte sur l'opération (souvent écrite dans son adresse, par exemple « /2022/06/ » pour juin 2022). Une page décrit SON présent, pas le nôtre : ce qu'une page de 2023 annonçait « pour juin » est passé, et une date écrite sans année se lit par rapport à la date de sa page. La date de modification d'une page dit seulement quand la page a été retouchée : une rubrique (finances, travaux, marchés) complétée cette année garde des informations anciennes, et cette date ne date jamais ce que la page décrit.

date_iso : la date de cette étape, sous la forme AAAA-MM-JJ, AAAA-MM ou AAAA (« rentrée 2025 » donne 2025-09, « été 2024 » 2024-07).

etat : où en est l'opération aujourd'hui, d'après cette étape.

achevement_constate, suite_annoncee, operation_d_ensemble : ce que disent les descriptions, sans rien supposer.

ampleur, à l'échelle de cette commune :
- structurante : elle transforme un quartier ou dote la commune d'un équipement majeur (zone d'aménagement, programme de renouvellement urbain, ligne de transport, nouveau groupe scolaire, grand équipement) ;
- notable : un bâtiment construit, agrandi ou rénové en profondeur, une rue, une place ou un parc réaménagé ;
- modeste : un aménagement durable mais limité (aire de jeux, borne de recharge, plateau ralentisseur, réfection d'une rue, rénovation d'un équipement sportif) ;
- minime : une intervention de quelques jours qui ne change pas durablement le lieu.
Dans un village de quelques centaines d'habitants, la réfection d'une rue ou une borne de recharge est notable ; dans une ville de plusieurs dizaines de milliers d'habitants, elle est modeste.

precision : une phrase qui applique la règle du verdict, en comparant la date de l'étape aux dates repères ci-dessous.

verdict :
- garder : un projet en préparation, en cours, ou livré il y a un an environ, c'est-à-dire en ${dixHuit} ou après, ou un projet livré dont une suite est annoncée ;
- ancienne : l'opération a été livrée avant ${dixHuit} et rien n'est annoncé après ; ou bien sa plus récente information est si ancienne que, compte tenu de la durée habituelle de ses études et de ses travaux, une opération de cette nature est forcément achevée depuis plus d'un an : quelques semaines de travaux annoncées avant ${deux}, un plan de financement, une demande de subvention ou un avis de marché de tels travaux daté d'avant ${deux}, un bâtiment dont les études étaient en cours il y a cinq ans ou plus. Ces documents sont datés : leur date suffit à juger. Seule une opération d'ensemble menée par tranches sur dix ans et plus (zone d'aménagement, quartier en renouvellement urbain, programme de renouvellement urbain) ne se tient pour achevée que si une description le dit (livraison, inauguration, clôture), car son échéance annoncée glisse souvent et un programme « jusqu'en 2024 » peut se poursuivre ; un bâtiment, même grand, n'en est pas une ;
- existant : la description présente un lieu ou un équipement qui existe déjà (son histoire, ses usages, son fonctionnement) sans travaux en préparation, en cours ou récents ;
- entretien : de l'entretien courant ou une réparation qui remet un lieu en état sans le transformer, et qu'un habitant de cette commune ne citerait pas comme un projet ;
- ponctuelle : une intervention de quelques jours sans suite (déplacer un ralentisseur, poser des bornes, fermer une rue une journée), même faite par la commune ;
- proposition : une idée soumise au vote ou à l'avis des habitants dont rien ne dit qu'elle a été retenue, ou un souhait sans décision. Une page qui soumet des idées au vote ne dit pas lesquelles l'ont emporté : si une autre description annonce les lauréats, seules celles-là sont des projets ;
- dispositif : une aide, un accompagnement, une campagne auprès des propriétaires, un service ou une démarche qui n'aménage aucun lieu précis ;
- recapitulatif : la description ne fait qu'énumérer des opérations distinctes (programme d'investissement, bilan de mandat, budget) sans décrire un aménagement à elle.

Applique la même mesure à toutes les opérations : deux opérations livrées à la même date reçoivent le même verdict. Une petite commune n'a parfois que trois projets, tous modestes : ce sont ses projets, garde-les. N'écarte une opération pour son âge que si une date le montre : sans date, garde-la. Dans le doute entre garder et écarter, garde.`;
}

/* VÉRIFICATION DE L'ÂGE PAR LE CALCUL.

   L'IA date la dernière étape de chaque opération et dit ce que les
   descriptions constatent ; comparer cette date à celle du jour est un calcul,
   et le code le refait. Mesure du banc du 10/11/2026, sur des consignes qui
   donnaient pourtant les dates repères en clair : l'école Jean Moulin de
   Vienne, livrée à la rentrée 2025, écartée comme ancienne ; un city-stade
   rénové au printemps 2024 gardé ; le renouvellement urbain de la Vallée de
   Gère écarté sur l'échéance « jusqu'en 2024 » d'une page de 2024, alors
   qu'aucune page ne le dit achevé. Le verdict de l'IA est corrigé dans ces
   seuls cas, où il contredit la règle qu'elle a reçue :
   - une opération d'ensemble n'est jamais tenue pour achevée sur une échéance,
     seulement sur un achèvement constaté ;
   - une opération dont la dernière étape a moins de FENETRE_LIVRAISON_MOIS
     n'est pas ancienne ;
   - une opération livrée, constatée achevée, sans suite annoncée, dont la
     livraison a plus de FENETRE_LIVRAISON_MOIS, est ancienne.
   Une date partielle se lit à la fin de sa période (« 2025 » vaut décembre
   2025) : dans le doute, l'opération paraît plus récente, donc gardée.

   La fenêtre traduit le « livré depuis un an environ » du propriétaire : un
   an, et six mois de marge pour l'« environ », ce qui garde une école livrée à
   la rentrée de l'an dernier. */
const FENETRE_LIVRAISON_MOIS = 18;
function ageEnMois(iso) {
  const d = dateIso(iso);
  if (!d) return null;
  const fin = new Date(Date.UTC(Number(d.annee), d.mois ? Number(d.mois) - 1 : 11, d.jour ? Number(d.jour) : 28, 12));
  return (Date.now() - fin.getTime()) / (30.44 * 86400000);
}
function verifierLAge(sel) {
  const age = ageEnMois(sel.date_iso);
  if (sel.verdict === 'ancienne' && sel.operation_d_ensemble && !sel.achevement_constate) {
    sel.verdict = 'garder'; sel.corrige = 'opération d\'ensemble dont aucune description ne constate l\'achèvement';
  } else if (sel.verdict === 'ancienne' && age !== null && age <= FENETRE_LIVRAISON_MOIS) {
    sel.verdict = 'garder'; sel.corrige = `dernière étape datée de ${Math.round(age)} mois`;
  } else if (sel.verdict === 'garder' && sel.etat === 'livree' && sel.achevement_constate && !sel.suite_annoncee
    && !sel.operation_d_ensemble && age !== null && age > FENETRE_LIVRAISON_MOIS) {
    sel.verdict = 'ancienne'; sel.corrige = `livrée il y a ${Math.round(age)} mois, sans suite annoncée`;
  }
}

/**
 * Juge chaque opération : actualité, ampleur, et place sur la carte.
 * @param {Array<{url: string, label: string, page: string}>} pdfs - documents retenus par la lecture, avec leur page
 * @returns {Promise<{gardees: Array<Object>, ecartees: Array<Object>}>}
 */
export async function selectionnerLesProjets(commune, operations, pdfs = [], echeance = Infinity) {
  if (!operations.length) return { gardees: [], ecartees: [] };
  const aujourdhui = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const dateDe = (iso) => (iso ? dateLisible(iso) : '');
  const documentsDe = new Map();
  for (const d of pdfs) {
    const cle = normaliserUrl(d.page || '');
    if (!documentsDe.has(cle)) documentsDe.set(cle, []);
    documentsDe.get(cle).push({ intitule: d.label || nomDeFichier(d.url), adresse: d.url });
  }
  const fiche = (p, i) => ({
    index: i,
    titre: p.title || '',
    lieu: p.place || p.geo_query || '',
    descriptions: (p.descriptions_lues || [{ titre: p.title, description: p.description, page: p.source_url }]).map((d) => ({
      titre: d.titre || '',
      description: d.description || '',
      page: d.page || '',
      ...(d.avis_du ? { avis_de_marche_paru_le: d.avis_du } : {}),
      ...(d.publiee ? { page_publiee_le: dateDe(d.publiee) } : {}),
      ...(d.modifiee && d.modifiee !== d.publiee ? { page_modifiee_le: dateDe(d.modifiee) } : {}),
      ...(documentsDe.get(normaliserUrl(d.page || ''))?.length ? { documents_de_la_page: documentsDe.get(normaliserUrl(d.page || '')).slice(0, 10) } : {}),
    })),
  });
  const parLot = operations.length > SELECTION_LOT_MAX;
  const appel = (indices) => {
    const fiches = indices.map((i) => fiche(operations[i], i));
    const dedans = new Set(indices);
    const contenu = parLot
      ? { a_juger: fiches, autres_operations: operations.map((p, i) => ({ index: i, titre: p.title || '', lieu: p.place || p.geo_query || '' })).filter((o) => !dedans.has(o.index)) }
      : fiches;
    return openAIStructured(
      [{ role: 'system', content: consigneSelection(commune, aujourdhui, parLot) }, { role: 'user', content: JSON.stringify(contenu) }],
      'selection_projets', SELECTION_SCHEMA, 800 + 150 * indices.length, 150000, 0, SELECTION_MODEL, 3, {}, echeance
    );
  };
  // Les lots partent ensemble ; ranger() ne retient de chacun que les verdicts attendus de lui
  const juger = async (indices) => {
    const lots = [];
    for (let k = 0; k < indices.length; k += SELECTION_LOT_MAX) lots.push(indices.slice(k, k + SELECTION_LOT_MAX));
    /* Un lot en panne ne fait pas perdre les autres : ses opérations restent
       sans verdict et repassent avec les oubliées. */
    const reponses = await inChunks(lots, SELECTION_LOTS_ENSEMBLE, (lot) => appel(lot).catch((e) => {
      if (e instanceof EcheanceAtteinte || !parLot) throw e;
      console.warn(`[demo-generate] selection : un lot de ${lot.length} operation(s) sans reponse :: ${e?.message}`);
      return null;
    }));
    return reponses.map((out, k) => [out, new Set(lots[k])]);
  };
  const verdicts = new Map();
  const ranger = (out, attendus) => {
    for (const v of out?.operations || []) {
      if (attendus.has(v.index) && !verdicts.has(v.index)) verdicts.set(v.index, v);
    }
  };
  const tous = operations.map((_, i) => i);
  try {
    for (const [out, attendus] of await juger(tous)) ranger(out, attendus);
    /* Une longue liste revient parfois incomplète (mesure sur Noyal : 37
       verdicts pour 46 opérations, les neuf dernières sautées). Les oubliées
       sont jugées une seconde fois, seules, plutôt que gardées d'office. */
    const oubliees = tous.filter((i) => !verdicts.has(i));
    if (oubliees.length) for (const [out, attendus] of await juger(oubliees)) ranger(out, attendus);
  } catch (e) {
    if (e instanceof EcheanceAtteinte) throw e;
    // Sans jugement, ce qui n'en a pas reçu est gardé : une fiche de trop se voit, une fiche perdue ne se voit pas
    console.warn(`[demo-generate] selection incomplete, ${operations.length - verdicts.size} operation(s) gardees sans verdict :: ${e?.message}`);
  }
  operations.forEach((p, i) => {
    const v = verdicts.get(i);
    p.selection = v
      ? {
        etat: v.etat, ampleur: v.ampleur, derniere_etape: String(v.derniere_etape || '').trim(), date_iso: String(v.date_iso || '').trim(),
        achevement_constate: Boolean(v.achevement_constate), suite_annoncee: Boolean(v.suite_annoncee), operation_d_ensemble: Boolean(v.operation_d_ensemble),
        verdict: VERDICTS[v.verdict] ? v.verdict : 'garder', precision: String(v.precision || '').trim(),
      }
      : { verdict: 'garder', precision: 'opération sans verdict, gardée' };
    verifierLAge(p.selection);
  });
  const rang = (p) => { const k = AMPLEURS.indexOf(p.selection.ampleur); return k < 0 ? AMPLEURS.length : k; };

  /* Les doublons signalés sont fondus, chaque groupe sous l'opération lue la
     première. L'opération fondue est gardée si l'un de ses membres l'est, avec
     la plus grande ampleur de ses membres gardés : une description ancienne du
     même équipement n'efface pas sa description actuelle. */
  const chef = operations.map((_, i) => i);
  const racine = (i) => (chef[i] === i ? i : (chef[i] = racine(chef[i])));
  for (const [i, v] of verdicts) {
    const j = v.meme_operation_que;
    if (Number.isInteger(j) && j >= 0 && j < operations.length && j !== i) {
      const [a, b] = [racine(i), racine(j)].sort((x, y) => x - y);
      chef[b] = a;
    }
  }
  const groupes = new Map();
  operations.forEach((p, i) => {
    const r = racine(i);
    if (!groupes.has(r)) groupes.set(r, []);
    groupes.get(r).push(p);
  });
  const fondues = [...groupes.values()].map((g) => {
    if (g.length === 1) return g[0];
    const gardes = g.filter((p) => p.selection.verdict === 'garder');
    const porteur = g[0];
    const op = fondre(g, { titre: porteur.title, principal: porteur });
    op.descriptions_lues = g.flatMap((p) => p.descriptions_lues || []);
    op.selection = gardes.length
      ? { ...[...gardes].sort((a, b) => rang(a) - rang(b))[0].selection, fondue_avec: g.slice(1).map((p) => p.title) }
      : { ...porteur.selection, fondue_avec: g.slice(1).map((p) => p.title) };
    return op;
  });
  const nFondues = operations.length - fondues.length;
  if (nFondues) console.log(`[demo-generate] selection : ${nFondues} doublon(s) fondu(s) :: ${fondues.filter((p) => p.selection.fondue_avec).map((p) => `${p.title} <- ${p.selection.fondue_avec.join(' ; ')}`).join(' | ')}`);
  const gardees = fondues.filter((p) => p.selection.verdict === 'garder');
  const ecartees = fondues.filter((p) => p.selection.verdict !== 'garder');
  if (verdicts.size < operations.length) console.warn(`[demo-generate] selection : ${operations.length - verdicts.size} operation(s) sans verdict, gardees`);
  /* Les plus structurantes d'abord : la localisation et l'illustration
     travaillent dans l'ordre de la liste, et une carte se lit par ses grands
     projets. À ampleur égale, l'ordre de la lecture est gardé. */
  gardees.sort((a, b) => rang(a) - rang(b));
  return { gardees, ecartees };
}
