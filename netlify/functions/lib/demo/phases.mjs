/* ============================================================================
   L'ENCHAÎNEMENT DES PHASES

   Le brouillon d'une génération, la première invocation, la reprise de
   chaque phase par tranches et le rejeu d'une carte déjà faite.
   ============================================================================ */

import { slugify } from '../../../../admin-src/src/lib/securite.js';
import { ageDuBrouillonMin, echeanceDeLInvocation, ecrituresEnSerie, verrouVivant } from '../demo-tranches.mjs';
import { SUPABASE_URL } from '../http.mjs';
import { corpsJson } from '../supabase-service.mjs';
import { coreRedact } from './articles.mjs';
import {
  closeRun, fichesDeLEspace, getInstance, insertRows, marqueDeLEspace, patchRun, updateInstance,
} from './base.mjs';
import { coreExplore } from './exploration.mjs';
import { pointDeRepere } from './geometrie.mjs';
import { coreGeo } from './localisation.mjs';
import { coreMedia } from './medias.mjs';
import { _tokens, avecLesTokensEnCours, cumulerTokens } from './openai.mjs';
import { coreSources } from './phase-sources.mjs';
import { fetchWithTimeout, lireJson } from './reseau.mjs';
import { inChunks } from './texte.mjs';

const VILLE_PREFIX = 'essai-';

/* La phase qui suit chaque état du brouillon, et celle qu'un verrou de transit
   (`running-…`, posé par runPhase) laisse en cours avec son état d'entrée.
   La route d'analyse s'en sert pour reprendre une génération, la tâche de
   reprise (demo-reprise-scheduled) pour la poursuivre quand la page est partie. */
export const SUITE_DU_BROUILLON = {
  'draft-sources': 'ai', 'draft-ai': 'locate', 'draft-locate': 'media', 'draft-media': 'redact', 'draft': 'create',
};
export const REPRISE_DU_VERROU = {
  'running-draft-ai': ['draft-sources', 'ai'],
  'running-draft-locate': ['draft-ai', 'locate'],
  'running-draft-media': ['draft-locate', 'media'],
  'running-draft': ['draft-media', 'redact'],
};

/* Wrappers de phase : chargent le brouillon, exécutent un cœur, sauvegardent,
   annoncent la phase suivante. Chaque invocation reste courte. */

async function saveDraft(ville, insee, communeNom, ipHash, status, state) {
  await insertRows('demo_instances', [{
    ville,
    commune_insee: insee,
    commune_nom: communeNom,
    ip_hash: ipHash,
    status,
    payload: state,
  }]);
}

/* Banc d'essai : DEMO_ETATS_DIR enregistre l'etat apres chaque tranche, tel
   que la production l'ecrirait dans demo_instances (meme serialisation). */
async function etatDuBanc(nom, state) {
  const dossier = process.env.DEMO_ETATS_DIR;
  if (!dossier || !state || process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  const fs = await import('node:fs');
  fs.mkdirSync(dossier, { recursive: true });
  fs.writeFileSync(`${dossier}/${nom}.json`, corpsJson(state));
}

export async function runSources(send, step, insee, ipHash, runState) {
  // cumulerTokens n'était appelé que par runPhase : la phase sources, qui
  // consomme pourtant de l'IA (choix du logo, tri des marchés), n'était jamais
  // comptée et le journal sous-estimait la dépense de toute une étape.
  /* Banc d'essai (voie locale seulement) : DEMO_REPRISE_ETAT repart d'un etat
     enregistre par une generation precedente, a la phase DEMO_REPRISE_DEPUIS
     (coreGeo, coreMedia ou coreRedact). Rejouer les dernieres phases sans
     refaire la lecture du site coute dix fois moins cher. */
  const reprise = !process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.DEMO_REPRISE_ETAT
    ? JSON.parse((await import('node:fs')).readFileSync(process.env.DEMO_REPRISE_ETAT, 'utf8'))
    : null;
  const state = reprise || cumulerTokens(await coreSources(send, step, insee, runState));
  if (!state) return;
  if (!reprise) await etatDuBanc('coreSources', state);
  // Le run voyage dans le brouillon : les cinq invocations suivantes sont des
  // processus distincts, c'est le seul fil qui les relie a la meme generation.
  if (runState?.id) {
    state.run = { id: runState.id, startedAt: runState.startedAt };
    await patchRun(runState.id, {
      commune_nom: state.commune.nom,
      sources_count: state.stats?.sources ?? null,
      phase: 'sources',
      // Trace durable : le site de la commune a-t-il pu etre lu ?
      ...(state.stats?.site_bloque ? { error_message: 'site de la commune : lecture automatique bloquee' } : {}),
      tokens_in: state.stats?.tokens_in ?? 0,
      tokens_out: state.stats?.tokens_out ?? 0,
      ia_calls: state.stats?.appels_ia ?? 0,
    });
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    /* Local : pas de persistance possible, on enchaîne tout dans l'invocation.
       Les phases découpées en tranches sont rejouées sur place tant qu'elles
       demandent la main, exactement comme le ferait le client en production. */
    const ordre = ['coreExplore', 'coreGeo', 'coreMedia', 'coreRedact'];
    const depuis = reprise ? ordre.indexOf(process.env.DEMO_REPRISE_DEPUIS) : 0;
    const enchainer = async (core, s) => {
      if (ordre.indexOf(core.name) < depuis) return s;
      let courant = s;
      /* Chaque phase s'arrete d'elle-meme (ses propres plafonds de tranches et
         de pages). La limite ici n'est qu'un garde-fou contre une boucle : a
         14 tours, elle coupait une exploration de metropole passee par
         l'etage intercommunal puis le repechage, et la localisation recevait
         un etat inacheve (Vienne, 10/11/2026). */
      for (let tour = 0; tour < 60 && courant; tour++) {
        /* Chaque tour reçoit l'échéance d'une invocation de production : sans
           elle, la rédaction se donnait 22 s par tranche quand sa première
           étape en demande 25, et tournait sans écrire un seul article (banc
           du 15/12/2026). */
        courant = await core(send, step, courant, { echeance: echeanceDeLInvocation(Date.now()) });
        await etatDuBanc(`${core.name}-${tour}`, courant);
        if (!courant?.__continue) return courant;
        delete courant.__continue;
      }
      return courant;
    };
    const s2 = await enchainer(coreExplore, state);
    if (!s2) return;
    const s3 = await enchainer(coreGeo, s2);
    // coreGeo renonce quand trop peu de projets sont situés : il a déjà expliqué
    // pourquoi à l'écran, on s'arrête là plutôt que de casser sur un état nul.
    if (!s3) return;
    const s4 = await enchainer(coreMedia, s3);
    if (!s4) return;
    /* La rédaction est elle aussi découpée en tranches depuis qu'elle fait un
       appel par projet : sans `enchainer`, la voie locale n'écrivait plus que
       les trois premiers articles. */
    /* Banc d'essai : DEMO_REPRISE_JUSQUA=coreMedia arrete la reprise apres les
       illustrations, pour les mesurer sans payer la redaction. */
    const s5 = process.env.DEMO_REPRISE_JUSQUA === 'coreMedia' ? s4 : await enchainer(coreRedact, s4);
    if (!s5) return;
    // Audit local : DEMO_DUMP=1 déverse les artefacts complets (projets
    // localisés, illustrations retenues, articles rédigés) dans les logs
    // serveur, seule façon de les inspecter sans persistance Supabase.
    if (process.env.DEMO_DUMP) {
      console.log('[demo-dump] ' + JSON.stringify({
        commune: s5.commune,
        mairie: {
          host: s5.mairie?.host,
          logoUrl: s5.mairie?.logoUrl,
          themeColor: s5.mairie?.themeColor,
          pages: s5.mairie?.pages?.map((p) => ({ url: p.url, title: p.title, chars: p.text?.length })),
          pdfs: s5.mairie?.pdfs?.map((p) => p.url),
          imagesCount: s5.mairie?.images?.length,
        },
        stats: { ...s5.stats, tokens_in: _tokens.input, tokens_out: _tokens.output, appels_ia: _tokens.appels },
        located: s5.located,
        articles: s5.articles,
      }));
    }
    send({
      type: 'error',
      message: 'Environnement local sans clé service Supabase : la création de l\'espace est désactivée ici. En production, cette étape fonctionne.',
      debug: 'SUPABASE_SERVICE_ROLE_KEY absente du contexte (netlify dev)',
    });
    return;
  }

  // Communes homonymes : la clé reste lisible, l'INSEE n'est ajouté qu'en cas
  // de collision réelle (Castres du Tarn vs Castres de l'Aisne)
  let ville = `${VILLE_PREFIX}${slugify(state.commune.nom)}`;
  const clash = await getInstance({ ville });
  if (clash && clash.commune_insee !== insee) {
    ville = `${VILLE_PREFIX}${slugify(state.commune.nom)}-${insee.toLowerCase()}`;
  }
  await saveDraft(ville, insee, state.commune.nom, ipHash, 'draft-sources', state);
  if (runState?.id) await patchRun(runState.id, { ville });
  send({ type: 'phase', next: 'ai', ville });
}

// Wrapper commun des phases intermediaires : charge le brouillon a l'etat
// attendu, execute le coeur, sauvegarde, annonce la phase suivante. Si le coeur
// renonce (state null : sources insuffisantes en ai), echec definitif propre.
/* Compteur d'echecs d'une phase, pose par le handler sous la cle `_attempts_<route>`.
   Il vit dans le brouillon, donc il survit aux invocations : c'est voulu, sans
   quoi l'anti-boucle ne verrait jamais deux echecs de suite. Mais il n'etait
   remis a zero QU'AU moment d'atteindre le plafond, jamais apres un travail
   reussi. Une phase decoupee en tranches - la localisation en compte jusqu'a
   quatorze - qui rencontre un incident passager sur sa premiere tranche puis un
   autre sur sa troisieme atteignait donc 2 sur 2 et la generation etait
   abandonnee, alors qu'elle avancait normalement entre les deux. */
export function oublierLesEchecs(payload, route) {
  const cles = [`_attempts_${route}`, `_sansAvancee_${route}`];
  if (!payload || cles.every((c) => payload[c] === undefined)) return payload;
  const reste = { ...payload };
  for (const c of cles) delete reste[c];
  return reste;
}

/* Invocations d'une phase qui se sont succédé sans rien enregistrer. Une
   invocation tuée par la plateforme n'atteint pas le `catch` du handler : le
   compteur d'échecs ci-dessus ne la voit pas, et l'écran relançait la même
   phase à l'aveugle (neuf fois sur la rédaction de Villeurbanne, le
   13/11/2026). Ce compteur est posé dans le brouillon à l'entrée de chaque
   invocation et retiré par tout enregistrement qui avance (oublierLesEchecs) :
   s'il atteint son plafond, les invocations précédentes sont mortes sans
   laisser de trace, et rappeler la phase ne ferait que repayer. */
const TRANCHES_SANS_AVANCEE_MAX = 2;

async function runPhase(send, step, ville, { expect, core, nextStatus, nextPhase, selfPhase, route, peutConclure = false }, runState) {
  const instance = await getInstance({ ville });
  /* Le run est retrouvé AVANT tout contrôle : sans cela, un abandon sur
     « analyse introuvable » laissait la ligne du journal en `running`, donc
     indiscernable d'un visiteur qui ferme son onglet. Le symptôme le plus utile
     à voir serait précisément celui qu'on ne verrait pas. */
  if (runState && instance?.payload?.run?.id) {
    runState.id = instance.payload.run.id;
    runState.startedAt = instance.payload.run.startedAt || runState.startedAt;
  }

  let statut = instance?.status;
  const ageMin = ageDuBrouillonMin(instance);

  /* Guérison d'un verrou resté en place. Une invocation tuée en plein vol laisse
     le statut de transit `running-<suite>` : son catch n'a pas pu le relâcher.
     Le client, lui, reprend désormais directement sur la phase courante au lieu
     de repasser par la route d'analyse, qui était le seul endroit sachant
     débloquer ce cas. Sans cette guérison ici, un simple hoquet réseau pendant
     une tranche terminait la démo sur un échec, brouillon intact et IA déjà
     payée. Le découpage en tranches multiplie les occasions : une métropole
     enchaîne dix à trente invocations au lieu de six. */
  if (instance?.payload && statut === `running-${nextStatus}` && ageMin < 15) {
    /* Sauf quand le verrou est frais : une invocation travaille dessus, celle
       que le serveur a relayée après le départ du visiteur. Le visiteur revenu
       attend qu'elle finisse au lieu de lancer la même phase une seconde fois. */
    if (verrouVivant(instance)) {
      send({ type: 'error', kind: 'occupe', retryable: true, message: 'La génération continue…', debug: `phase=${route} en cours dans une autre invocation` });
      return;
    }
    console.warn(`[demo-generate] verrou de transit relâché sur ${ville} (${statut})`);
    await updateInstance(ville, { status: expect });
    statut = expect;
  }

  // La phase a déjà abouti et c'est l'annonce qui s'est perdue : on avance au
  // lieu de refaire le travail (et de le repayer).
  if (instance?.payload && statut === nextStatus) {
    send({ type: 'phase', next: nextPhase, ville });
    return;
  }

  if (!instance?.payload || statut !== expect) {
    /* Rejouable : la route d'analyse sait retrouver la bonne phase depuis
       n'importe quel état avancé. Marquer cette erreur définitive coupait la
       seule protection contre une coupure réseau au milieu d'une génération. */
    send({
      type: 'error',
      message: 'Reprise de l\'analyse...',
      retryable: true,
      debug: `phase inattendue : ${statut || 'aucune instance'} (attendu ${expect})`,
    });
    return;
  }

  /* Verrou de phase. Rien n'empechait deux appels concurrents sur la meme
     ville d'executer la meme phase en parallele : le client rejoue sur
     coupure, et chaque rejeu repayait l'IA. Le statut passe en transit AVANT
     l'execution, ce qui fait echouer le controle `status !== expect` du second
     appel. Le brouillon est conserve pour permettre une reprise. */
  const enCours = `running-${nextStatus}`;
  const cleSansAvancee = `_sansAvancee_${route}`;
  const sansAvancee = instance.payload[cleSansAvancee] || 0;
  if (sansAvancee >= TRANCHES_SANS_AVANCEE_MAX && !peutConclure) {
    console.error(`[demo-generate] ${ville} : ${sansAvancee} invocations de suite sans avancée sur phase=${route}, arrêt`);
    await updateInstance(ville, { status: expect, payload: oublierLesEchecs(instance.payload, route) });
    send({
      type: 'error',
      message: "La génération n'a pas pu aboutir pour cette commune. Réessayez plus tard, ou passez nous voir pour une démo guidée.",
      retryable: false,
      debug: `phase=${route} :: ${sansAvancee} invocations interrompues sans avancée`,
    });
    return;
  }
  instance.payload[cleSansAvancee] = sansAvancee + 1;
  await updateInstance(ville, { status: enCours, payload: instance.payload });
  /* Le journal suit l'activité : son balayage juge une génération perdue à son
     silence, pas à son âge (une métropole dépasse dix minutes). Un run que le
     balayage aurait clos trop tôt redevient en cours. */
  if (runState?.id) await patchRun(runState.id, { status: 'running', ended_at: null });

  /* Ce que le cœur sait de son invocation : l'heure à laquelle il doit avoir
     fini, de quoi enregistrer son avancée sans attendre la fin de sa tranche,
     et s'il doit conclure avec ce qu'il a. Seule la rédaction s'en sert. */
  const ecritures = ecrituresEnSerie(() => updateInstance(ville, { payload: avecLesTokensEnCours(oublierLesEchecs(instance.payload, route)) }));
  const ctx = {
    echeance: echeanceDeLInvocation(runState?.debutInvocation ?? Date.now()),
    sauver: () => ecritures.demander(),
    conclure: sansAvancee >= TRANCHES_SANS_AVANCEE_MAX,
  };

  let state;
  try {
    state = await core(send, step, instance.payload, ctx);
    await ecritures.vider();
    state = cumulerTokens(state);
  } catch (e) {
    await ecritures.vider();
    // On rend la phase rejouable : sans cela l'instance resterait verrouillee
    await updateInstance(ville, { status: expect });
    throw e;
  }
  if (!state) {
    // Renoncement propre du cœur (sources insuffisantes) : ce n'est pas une
    // panne, mais c'est un échec du point de vue du visiteur. Il est journalisé
    // comme tel, sinon ces communes-là resteraient invisibles.
    await updateInstance(ville, { status: 'failed', payload: null });
    if (runState) {
      runState.closed = true;
      await closeRun(runState.id, 'failed', { phase: nextPhase, error: runState.lastError || 'sources insuffisantes', startedAt: runState.startedAt });
    }
    return;
  }
  /* Phase INACHEVEE : le cœur a consommé son budget de temps sans finir.
     Depuis que le nombre de projets n'est plus plafonné, la localisation d'une
     métropole ne tient plus dans une seule invocation. On sauvegarde l'avancée,
     on remet l'instance dans son état d'entrée, et on redemande LA MEME phase :
     elle reprendra à son curseur. Sans cela, le budget épuisé faisait
     simplement basculer tous les projets suivants en « non localisable ». */
  if (state.__continue && selfPhase) {
    delete state.__continue;
    // Une tranche qui aboutit efface l'ardoise : voir oublierLesEchecs.
    await updateInstance(ville, { status: expect, payload: oublierLesEchecs(state, route) });
    if (runState?.id) {
      await patchRun(runState.id, {
        phase: selfPhase,
        tokens_in: state.stats?.tokens_in ?? 0,
        tokens_out: state.stats?.tokens_out ?? 0,
        ia_calls: state.stats?.appels_ia ?? 0,
      });
    }
    send({ type: 'phase', next: selfPhase, ville });
    return;
  }

  await updateInstance(ville, { status: nextStatus, payload: oublierLesEchecs(state, route) });
  if (runState?.id) {
    await patchRun(runState.id, {
      phase: nextPhase,
      tokens_in: state.stats?.tokens_in ?? 0,
      tokens_out: state.stats?.tokens_out ?? 0,
      ia_calls: state.stats?.appels_ia ?? 0,
    });
  }
  send({ type: 'phase', next: nextPhase, ville });
}

export const runAi = (send, step, ville, rs) => runPhase(send, step, ville, { route: 'ai', expect: 'draft-sources', core: coreExplore, nextStatus: 'draft-ai', nextPhase: 'locate', selfPhase: 'ai' }, rs);
export const runLocate = (send, step, ville, rs) => runPhase(send, step, ville, { route: 'locate', expect: 'draft-ai', core: coreGeo, nextStatus: 'draft-locate', nextPhase: 'media', selfPhase: 'locate' }, rs);
export const runMedia = (send, step, ville, rs) => runPhase(send, step, ville, { route: 'media', expect: 'draft-locate', core: coreMedia, nextStatus: 'draft-media', nextPhase: 'redact', selfPhase: 'media' }, rs);
export const runRedact = (send, step, ville, rs) => runPhase(send, step, ville, { route: 'redact', expect: 'draft-media', core: coreRedact, nextStatus: 'draft', nextPhase: 'create', selfPhase: 'redact', peutConclure: true }, rs);

/* ─── Rejeu d'un espace déjà prêt ───

   Une commune déjà générée ouvrait directement l'écran de fin : le visiteur
   tapait son nom et recevait une carte toute faite, sans rien voir se
   construire. On lui rejoue désormais la construction avec ce qui est VRAI :
   les fiches publiées, leur emplacement, leur tracé et leur illustration,
   plus le logo et la couleur de la mairie. Aucune source ni citation n'est
   rejouée : elles ne sont plus conservées une fois l'espace publié, et en
   inventer serait mentir devant un élu.

   Tout est borné (6 s au plus) et rien n'est bloquant : un rejeu manqué rend
   simplement l'écran de fin d'avant. */
const REJEU_BUDGET_MS = 6000;
const LOGO_PAR_DEFAUT = /\/img\/logos\/classic_color\.png$/;

/* Point affiché pour une fiche : son repère ponctuel s'il a été publié, sinon
   le point de repère de son emprise, exactement comme à la génération. */
export function pointDuRejeu(fc) {
  const features = (fc?.features || []).filter((f) => f?.geometry?.coordinates);
  if (!features.length) return null;
  const point = features.find((f) => f.geometry.type === 'Point');
  const emprise = features.find((f) => f.geometry.type !== 'Point') || null;
  const coords = point ? point.geometry.coordinates : pointDeRepere(emprise.geometry);
  if (!coords || !Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) return null;
  return { lng: coords[0], lat: coords[1], geometry: emprise ? emprise.geometry : null };
}

export async function lireRejeu(ville) {
  const echeance = Date.now() + REJEU_BUDGET_MS;
  const [lignes, marques] = await Promise.all([
    fichesDeLEspace(ville, 'project_name,geojson_url,cover_url', 4000).catch((e) => { if (e.status) return null; throw e; }),
    marqueDeLEspace(ville, 4000).catch(() => null),
  ]);
  if (!lignes) return null;
  const branding = marques?.[0] || null;

  // Les tracés sont des fichiers de notre propre stockage, rien d'autre n'est lu
  const items = await inChunks(lignes, 8, async (l) => {
    if (!l.geojson_url || !String(l.geojson_url).startsWith(`${SUPABASE_URL}/`)) return null;
    try {
      const r = await fetchWithTimeout(l.geojson_url, {}, 4000);
      if (!r.ok) return null;
      const point = pointDuRejeu(await lireJson(r));
      if (!point) return null;
      return { title: l.project_name, cover: l.cover_url || null, ...point };
    } catch { return null; }
  }, echeance);

  return {
    items: items.filter(Boolean),
    logo: branding?.logo_url && !LOGO_PAR_DEFAUT.test(branding.logo_url) ? branding.logo_url : null,
    color: branding?.primary_color || null,
  };
}
