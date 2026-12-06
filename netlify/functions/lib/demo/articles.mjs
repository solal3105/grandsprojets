/* ============================================================================
   L'ARTICLE D'UNE FICHE

   L'appel qui écrit l'article d'un projet à partir de ses sources, puis la
   phase de rédaction, qui avance par étapes enregistrées.
   ============================================================================ */

import { prochaineEtape } from '../demo-tranches.mjs';
import { blocSources, hoteLisible, promptArticle, retirerLesLiens } from '../redaction.mjs';
import { nomDeFichier } from './lecture.mjs';
import { openAIStructured } from './openai.mjs';
import { PHASE_BUDGET_MS } from './reglages.mjs';
import { sourcesDuProjet } from './sources-projet.mjs';
import { aujourdhuiEnLettres, dateLisible } from './texte.mjs';

/* ─── RÉDACTION D'UN ARTICLE ───

   Un article par projet, en deux étapes : le code lit les sources du projet
   (pages citées et PDF de ces pages, avec leur date de publication), puis un
   seul appel lit leur texte et écrit l'article.

   Banc d'essai du 13/11/2026 (48 projets de 177 communes, notes à l'aveugle
   sur 20, audit indépendant). La rédaction précédente tirait d'abord des
   faits recopiés mot pour mot, par lots de 15 000 signes, faisait vérifier à
   quel projet se rapportait chacun, puis les donnait au rédacteur sans leur
   contexte, avec la consigne de tous les employer. Elle écrivait des listes,
   des redites et des futurs périmés, prenait un avenant pour le coût total et
   « le 24 décembre précédent » pour une date du jour : 9,8 sur 40 projets
   jamais vus pendant les réglages, pour 0,0075 $ par article. Le rédacteur
   qui lit le texte des pages et la liste des autres opérations de la carte
   obtient 12,9, ses erreurs graves passent de 5 projets sur 40 à 1, pour
   0,0067 $ ; un appel dure 6 s en médiane et 16 s au plus.

   Le rédacteur peut aussi répondre que les sources ne disent presque rien du
   projet : une tribune de quelques lignes, un remerciement. La fiche garde
   alors sa description, sans article qui n'apprendrait rien de plus. */
/* Plafond de sortie d'un article, raisonnement compris : gpt-5.4-mini compte
   ses jetons de raisonnement dans la sortie. */
const ARTICLE_MAX_TOKENS = 6000;
/* Le rédacteur, à raisonnement bas. Au banc du 13/11/2026, gpt-5.4-mini
   obtenait 12,4 sur 20 là où gpt-4.1-mini obtenait 9,1 avec la même entrée,
   qu'il mêlait aux opérations voisines ; gpt-5.4 coûtait d'avance plus que la
   rédaction précédente et n'a pas été retenu. */
const REDACTION_MODEL = process.env.DEMO_REDACTION_MODEL || 'gpt-5.4-mini';

const ARTICLE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    assez_de_matiere: { type: 'boolean', description: 'false si les sources ne disent presque rien de ce projet lui-même (une simple mention dans une liste, un remerciement, un titre), au point qu\'un article n\'apprendrait rien de plus que son nom ; true sinon.' },
    /* L'état du projet à la date du jour, établi AVANT d'écrire : un
       équipement livré était raconté au futur depuis les pages de son
       chantier tant que le rédacteur n'avait pas à le dire d'abord. */
    etat_aujourdhui: { type: 'string', description: 'Où en est le projet aujourd\'hui, en une phrase, d\'après la source la plus récente qui le dit, avec sa date.' },
    markdown: { type: 'string', description: "L'article en markdown, et lui seul : aucun préambule, aucune phrase adressée au lecteur de la consigne." },
    description: { type: 'string', description: 'Deux ou trois phrases pour la fiche du projet sur la carte : ce qu\'est le projet et où il en est aujourd\'hui, au temps juste.' },
    sources_utilisees: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', description: 'Identifiant de la source (S1, S2...).' },
          titre: { type: 'string', description: 'Intitulé court en typographie courante : majuscule initiale et noms propres seulement, sans crochets ni capitales.' },
        },
        required: ['source', 'titre'],
      },
    },
  },
  required: ['assez_de_matiere', 'etat_aujourdhui', 'markdown', 'description', 'sources_utilisees'],
};

/* Les identifiants des sources (S2, S5...) servent au rédacteur à dire ce
   qu'il a employé ; ils n'ont rien à faire sous les yeux d'un habitant, et le
   modèle en sème parfois entre parenthèses malgré la consigne. */
const MARQUEURS_DE_SOURCES = /\s*\((?:\s*(?:et\s+)?S\d+\s*[,;]?)+\s*\)/g;

/* L'entrée du rédacteur : la fiche, puis chaque source avec ce qu'on sait
   d'elle. La consigne et cette matière ne changent pas d'un essai à l'autre,
   ce qui laisse jouer le cache d'OpenAI sur une reprise. */
function entreeDuRedacteur(commune, projet, sources) {
  const blocs = sources.map((s) => `=== ${s.id} : ${s.nature === 'pdf' ? 'document PDF' : 'page'}${s.titre ? ` « ${s.titre} »` : ''}, ${s.url}${s.publiee ? `, publiée en ligne le ${dateLisible(s.publiee) || s.publiee}` : ''}\n${s.lu}`).join('\n\n');
  return `PROJET : ${projet.title}\n${projet.place ? `LIEU : ${projet.place}\n` : ''}COMMUNE : ${commune.nom}\n${projet.description ? `CE QU'EN DIT LA FICHE : ${projet.description}\n` : ''}\nSOURCES :\n\n${blocs}`;
}

/**
 * Article d'un projet, écrit d'un seul appel à partir du texte de ses
 * sources : la dernière étape de sa rédaction (voir coreRedact).
 * @param {{nom: string}} commune
 * @param {Object} projet - la fiche (title, place, description)
 * @param {Array<Object>} sources - les sources lues (sourcesDuProjet), avec leur texte `lu`
 * @param {Array<{title: string}>} autres - les autres opérations de la carte
 * @param {number} timeoutMs
 * @returns {Promise<{markdown: string, description: string, etat: string}>}
 * @throws {SansArticle} si le rédacteur juge que les sources ne disent presque rien du projet
 */
export async function ecrireLArticle(commune, projet, sources, autres, timeoutMs) {
  const lues = sources.filter((s) => s.lu);
  if (!lues.length) throw new SansArticle('aucune source lisible');
  const system = promptArticle({ commune: commune.nom, autres, aujourdhui: aujourdhuiEnLettres() });
  const out = await openAIStructured([{ role: 'system', content: system }, { role: 'user', content: entreeDuRedacteur(commune, projet, lues) }],
    'article_projet', ARTICLE_SCHEMA, ARTICLE_MAX_TOKENS, timeoutMs, null, REDACTION_MODEL, 1, { reasoning: { effort: 'low' } });
  if (out.assez_de_matiere === false) throw new SansArticle('les sources ne disent presque rien du projet');
  const markdown = retirerLesLiens(String(out.markdown || '').replace(MARQUEURS_DE_SOURCES, '').trim());
  if (!markdown) throw new Error('Article vide');

  /* Les sources citées sous l'article sont celles que le rédacteur dit avoir
     employées, pages d'abord ; un PDF employé est présenté comme document
     officiel. La liste est construite ici : prié de citer ses sources
     lui-même, un modèle écrit des jetons internes à la place des adresses. */
  const parId = new Map(lues.map((s) => [s.id, s]));
  const employees = [];
  for (const u of out.sources_utilisees || []) {
    const s = parId.get(u.source);
    if (s && !employees.some((e) => e.s === s)) employees.push({ s, titre: String(u.titre || '').trim().slice(0, 140) });
  }
  const dossiers = employees.filter((e) => e.s.nature === 'pdf');
  const pages = employees.filter((e) => e.s.nature !== 'pdf').map((e) => ({ url: e.s.url, title: e.titre || e.s.titre || hoteLisible(e.s.url) }));
  const blocDossier = dossiers.length
    ? `\n\n## ${dossiers.length > 1 ? 'Les documents officiels sont en ligne' : 'Le document officiel est en ligne'}\n\n${dossiers.map((e) => `- [${e.titre || e.s.titre || nomDeFichier(e.s.url)}](${e.s.url})`).join('\n')}\n`
    : '';
  const description = retirerLesLiens(String(out.description || '').replace(MARQUEURS_DE_SOURCES, '').trim());
  return { markdown: `${markdown}${blocDossier}${blocSources(pages)}`, description, etat: String(out.etat_aujourdhui || '').trim() };
}

/* Phase RÉDACTION, découpée en ÉTAPES, chacune enregistrée dès qu'elle est
   finie : lire les sources du projet, puis écrire son article. Le 13/11/2026
   à Villeurbanne, un article à huit sources prenait une minute d'un seul
   tenant et n'était enregistré qu'à la fin de sa tranche : chaque invocation
   était tuée à 60 s avec tout son travail, et la reprise recommençait les
   mêmes articles. Une étape ne part que si sa durée maximale tient avant
   l'échéance de l'invocation, et ce qui est fini est déjà dans le brouillon
   quand vient la suivante. */
export const DUREES_DES_ETAPES = {
  // Pages à 8 s et PDF à 20 s, lus ensemble, puis leur analyse
  sources: 25000,
  /* Un appel du rédacteur : 6 s en médiane et 16 s au plus au banc du
     13/11/2026, sur 48 projets lus jusqu'à CORPUS_CHARS signes */
  ecriture: 40000,
};
/* Étapes menées de front. Une étape attend l'IA presque tout son temps :
   c'est leur nombre qui fait le débit, puisque chaque invocation ne laisse à
   chaque place que le temps d'une ou deux étapes. L'ancienne rédaction en
   menait déjà autant (trois articles et tous leurs lots) : le 13/11/2026 à
   Villeurbanne, neuf appels partis ensemble sont tous revenus. */
const ETAPES_DE_FRONT = 10;
/* Projets entamés à la fois : chacun garde ses sources dans le brouillon,
   réécrit à chaque étape, jusqu'à son article. */
const PROJETS_OUVERTS_MAX = 6;
// Un appel qui échoue se retente une fois, à l'invocation suivante, puis on fait sans
const ESSAIS_PAR_ETAPE = 2;
/* Filet de dépense. Chaque invocation de la rédaction avance, sinon le
   contrôle des tranches sans avancée l'arrête (voir runPhase) ; vingt-cinq
   projets demandent une vingtaine d'invocations. */
const REDACTION_MAX_TOURS = 40;

// Un projet qui n'aura pas d'article, sans que ce soit une panne
class SansArticle extends Error {}

/* Une source telle que le brouillon la garde : le texte que le rédacteur lit
   (`lu`), sans le reste. Il est borné (CORPUS_CHARS par projet), là où le
   texte complet d'un PDF de budget pèse plusieurs centaines de milliers de
   signes. */
export function sourceEnregistrable(s) {
  return { id: s.id, url: s.url, nature: s.nature, titre: s.titre || '', publiee: s.publiee || '', lu: s.lu };
}

// Tiret cadratin ou demi-cadratin entre deux mots : une virgule ; en tete de ligne : rien
function sansTiretLong(texte) {
  if (typeof texte !== 'string') return texte;
  return texte
    .replace(/(\d)[ \t]*[\u2013\u2014][ \t]*(\d)/g, '$1-$2')
    .replace(/^([ \t]*)[\u2013\u2014][ \t]*/gm, '$1')
    .replace(/[ \t]*[\u2013\u2014][ \t]*/g, ', ')
    .replace(/,\s*,/g, ',');
}

/* Une étape de la rédaction d'un projet. Elle modifie l'état du projet en
   place ; l'appelant enregistre le brouillon après chacune. */
async function executerEtape(e, state, ctx) {
  const { located, redac } = state;
  const projet = located[e.i];
  const p = redac.projets[e.i] || (redac.projets[e.i] = { etape: 'sources', essais: {} });

  if (e.type === 'sources') {
    const sources = await sourcesDuProjet(projet, state.mairie?.pdfs || []);
    if (!sources.length) throw new SansArticle('aucune source lisible');
    p.sources = sources.map(sourceEnregistrable);
    p.etape = 'ecriture';
    return;
  }

  const autres = located.filter((_, k) => k !== e.i);
  const { markdown, description, etat } = await ecrireLArticle(state.commune, projet, p.sources, autres, DUREES_DES_ETAPES.ecriture);
  ctx.send({ type: 'article-item', title: projet.title });
  /* La description de la fiche venait de la page lue a l'exploration, au
     temps de cette page (« ouverture prevue en 2025 » pour un equipement
     ouvert en fevrier 2026). Celle du redacteur est ecrite depuis les
     sources, a la date du jour : elle la remplace. */
  if (description) { projet.description_lue = projet.description; projet.description = description; }
  state.articles.push({ index: e.i, title: projet.title, markdown, etat });
  terminer(redac, e.i);
}

// Le projet sort de la rédaction, avec ou sans article : son état de travail est libéré
function terminer(redac, i) {
  if (!redac.finis.includes(i)) redac.finis.push(i);
  delete redac.projets[i];
}

/* Une étape qui a échoué. Un manque n'est pas une panne : un projet sans
   source lisible, ou dont les sources ne disent presque rien, garde sa fiche,
   avec sa description et sa photo. Un échec passager se retente d'abord. */
function apresUnEchec(e, err, state) {
  const { located, redac } = state;
  const projet = located[e.i];
  const p = redac.projets[e.i];
  if (err instanceof SansArticle) {
    console.log(`[demo-generate] "${projet.title}" sans article : ${err.message}`);
  } else if (p) {
    p.essais[e.type] = (p.essais[e.type] || 0) + 1;
    console.warn(`[demo-generate] rédaction de "${projet.title}", étape ${e.type}, essai ${p.essais[e.type]}/${ESSAIS_PAR_ETAPE} :: ${err?.message}`);
    if (p.essais[e.type] < ESSAIS_PAR_ETAPE) return;
    console.error(`[demo-generate] article "${projet.title}" :`, err?.message);
  }
  terminer(redac, e.i);
}

export async function coreRedact(send, step, state, ctx = {}) {
  const located = state.located;
  state.articles = state.articles || [];
  const redac = state.redac || (state.redac = { tours: 0, projets: {}, finis: [] });
  /* Brouillon de la version précédente, en cours au moment d'une mise en
     ligne : son curseur dit quels projets elle avait déjà traités. */
  if (!redac.projets) {
    redac.finis = Array.from({ length: Math.min(redac.curseur || 0, located.length) }, (_, k) => k);
    redac.projets = {};
    delete redac.curseur;
  }
  redac.tours++;

  step('articles', 'start',
    redac.tours === 1 ? 'Rédaction des articles de présentation' : 'Rédaction en cours',
    redac.tours === 1
      ? 'Un article par projet, écrit à partir des sources officielles consultées'
      : `${state.articles.length} article(s) écrit(s), ${located.length - redac.finis.length} restant(s)`);

  if (ctx.conclure) {
    const restants = located.map((_, i) => i).filter((i) => !redac.finis.includes(i));
    console.error(`[demo-generate] rédaction conclue sans ${restants.length} article(s) : les dernières invocations n'ont rien pu enregistrer`);
    for (const i of restants) terminer(redac, i);
  } else {
    const echeance = ctx.echeance ?? Date.now() + PHASE_BUDGET_MS;
    const enCours = new Set();
    const attentes = [];
    const ctxEtape = { send };
    /* Les places prennent la première étape qui tient dans le temps restant.
       Une place sans étape attend qu'une autre finisse, car la fin d'une
       étape en ouvre souvent une autre (la lecture des sources ouvre
       l'écriture). */
    await Promise.all(Array.from({ length: ETAPES_DE_FRONT }, async () => {
      for (;;) {
        const e = prochaineEtape(redac, located.length, enCours, echeance - Date.now(), DUREES_DES_ETAPES, PROJETS_OUVERTS_MAX);
        if (!e) {
          if (!enCours.size) return;
          await new Promise((r) => attentes.push(r));
          continue;
        }
        enCours.add(e.cle);
        try {
          await executerEtape(e, state, ctxEtape);
        } catch (err) {
          apresUnEchec(e, err, state);
        }
        enCours.delete(e.cle);
        ctx.sauver?.();
        attentes.splice(0).forEach((r) => r());
      }
    }));
  }
  // Les articles arrivent dans l'ordre ou ils finissent : rangés par projet
  state.articles.sort((x, y) => x.index - y.index);

  if (redac.finis.length < located.length) {
    if (redac.tours < REDACTION_MAX_TOURS) {
      step('articles', 'done', 'Rédaction en cours', `${state.articles.length} article(s) écrit(s)`);
      state.__continue = true;
      return state;
    }
    console.error(`[demo-generate] rédaction arrêtée après ${redac.tours} tranches, ${located.length - redac.finis.length} projet(s) sans article`);
  }
  delete state.__continue;

  /* Les titres et descriptions viennent des pages lues, les articles du
     modele : les uns comme les autres portent des tirets longs (« Avenue
     General Leclerc – Tranche 3 »), que la charte d'ecriture des fiches
     exclut. Un tiret entre deux mots devient une virgule, partout ou le texte
     est publie. */
  for (const p of located) {
    p.title = sansTiretLong(p.title);
    p.description = sansTiretLong(p.description);
  }
  for (const a of state.articles) a.markdown = sansTiretLong(a.markdown);
  console.log(`[demo-generate] articles : ${state.articles.length}/${located.length} (${redac.tours} tranche(s))`);
  step('articles', state.articles.length ? 'done' : 'skip', 'Articles rédigés', `${state.articles.length} article(s) de présentation`);
  state.redac = null;
  return state;
}
