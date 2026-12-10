/* ============================================================================
   FONCTION DEMO-GENERATE - route /api/demo-generate (SSE, deux phases)

   Phase « analyse » (par défaut) : recensement multi-sources en direct
   (site de la mairie + pages projets + PDFs officiels, presse locale lue en
   entier, marchés publics BOAMP), sélection IA en deux passes streamées avec
   citations obligatoires, localisation hybride (emprises réelles OSM,
   adresses BAN), illustrations (visuels officiels jugés par l'IA, puis vue
   aérienne IGN du lieu), un article recherché et rédigé par fiche. Résultat
   sauvegardé en brouillon
   (demo_instances.payload) puis événement { type: 'phase' } : l'écran
   enchaîne aussitôt la seconde invocation.

   Phase « create » : invocation fraîche et courte qui matérialise le
   brouillon (branding aux couleurs de la commune, modules, covers, articles,
   fiches, dossiers PDF) puis émet { type: 'done' } avec les statistiques du
   recensement. Ce découpage tient chaque invocation loin de la durée
   maximale d'exécution (la version monolithique était tuée en vol).

   Villes créées sous le préfixe `essai-` : exclues du sitemap et du
   llms.txt, noindex (voir docs/demo.md pour la désinstallation complète).
   ============================================================================ */

import { ageDuBrouillonMin, verrouVivant } from './lib/demo-tranches.mjs';
import {
  closeRun, countToday, createRun, deleteWhere, fichesDeLEspace, getInstance, patchRun, sweepStaleRuns,
  updateInstance,
} from './lib/demo/base.mjs';
import { runCreate } from './lib/demo/creation.mjs';
import { resetTokens } from './lib/demo/openai.mjs';
import { lireRejeu, runAi, runLocate, runMedia, runRedact, runSources } from './lib/demo/phases.mjs';
import { adresseDuRelais, entierPositif, relaisSuivant, relayer } from './lib/demo/relais.mjs';
import { sha256Hex } from './lib/http.mjs';

// Code INSEE d'une commune : 5 caracteres. Metropole (69244), Corse (2A004,
// 2B033), outre-mer (97411, 98801). La lettre corse est en 2e position.
export const INSEE_RE = /^(?:\d{2}|2[AB])\d{3}$/i;
const MAX_PER_IP_PER_DAY = 15;
const MAX_GLOBAL_PER_DAY = 80;
const MAX_PHASE_ATTEMPTS = 2; // au-dela, la phase est declaree en echec (anti-boucle)

/* ─── Handler SSE ─── */

export default async (req, context) => {
  const url = new URL(req.url);
  const phase = url.searchParams.get('phase') || 'analyse';
  const insee = (url.searchParams.get('commune') || '').toUpperCase();
  const villeParam = url.searchParams.get('ville') || '';
  // Invocation ouverte par le serveur lui-même, la page partie : lib/demo/relais.mjs
  const relais = entierPositif(url.searchParams.get('relais'));
  const essai = entierPositif(url.searchParams.get('essai'));

  // La lettre des codes corses est en DEUXIEME position (2A004, 2B033), pas en
  // troisieme : l'ancien motif \d{2}[0-9AB]\d{2} refusait les 360 communes de
  // Corse, qui partaient en 400 puis en quatre reprises identiques a l'ecran.
  if (phase === 'analyse' && !INSEE_RE.test(insee)) {
    return new Response(JSON.stringify({ error: 'Paramètre commune invalide (code INSEE attendu)' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': 'https://openprojets.com' },
    });
  }
  if (phase !== 'analyse' && !/^essai-[a-z0-9-]+$/.test(villeParam)) {
    return new Response(JSON.stringify({ error: 'Paramètre ville invalide' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': 'https://openprojets.com' },
    });
  }

  // Le compteur de tokens est de portee module : sur un conteneur reutilise il
  // cumulerait depuis le demarrage du conteneur et gonflerait le cout affiche.
  resetTokens();

  const encoder = new TextEncoder();
  /* Suivi de la generation en cours dans le journal demo_runs. Il est
     partage par toutes les branches : le `finally` s'en sert pour clore un
     run reste ouvert, ce qui est precisement le cas des echecs qu'on ne
     voyait pas. `issue` retient ce que l'invocation a annonce (la phase
     suivante, une reprise demandee), `pageQuittee` que personne ne l'ecoutait
     plus quand elle l'a fait : c'est alors au serveur de relayer. */
  const runState = {
    id: null, startedAt: Date.now(), debutInvocation: Date.now(), closed: false, lastError: null, definitif: false,
    issue: { suite: null, repriseDemandee: false, occupe: false }, annonce: false, pageQuittee: false,
  };
  // La page qui raccroche APRES l'annonce de la suite fait son travail normal
  const raccroche = () => { if (!runState.annonce) runState.pageQuittee = true; };
  req.signal?.addEventListener?.('abort', raccroche);
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj) => {
        // Toute erreur envoyee au client est aussi tracee serveur : plus aucun
        // echec silencieux (meme ceux qui ne passent pas par le catch)
        if (obj.type === 'error') {
          runState.lastError = obj.message;
          if (obj.retryable !== true) runState.definitif = true;
          // Une phase tenue par une autre invocation n'est pas a rejouer : elle avance
          else if (obj.kind === 'occupe') runState.issue.occupe = true;
          else runState.issue.repriseDemandee = true;
          console.warn(`[demo-generate] ERREUR envoyee (${obj.retryable ? 'retry' : 'definitive'}) :: ${obj.message}${obj.debug ? ' :: ' + obj.debug : ''}`);
        }
        if (obj.type === 'phase') runState.issue.suite = { next: obj.next, ville: obj.ville };
        if (['phase', 'done', 'error'].includes(obj.type)) runState.annonce = true;
        // La page partie, le flux est ferme : le travail continue, seul le recit se perd
        try { controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`)); } catch { /* flux fermé */ }
      };
      const step = (id, status, label, detail = '') => send({ type: 'step', id, status, label, detail });
      const t0 = Date.now();
      const heartbeat = setInterval(() => {
        try { controller.enqueue(encoder.encode(`: ping ${Date.now() - t0}\n\n`)); } catch { /* flux fermé */ }
      }, 5000);

      console.log(`[demo-generate] >>> phase=${phase} cible=${villeParam || insee}${relais ? ` relais=${relais}` : ''}`);
      try {
        // Le plafond quotidien ne gardait que la premiere phase. Les cinq
        // suivantes, qui portent l'essentiel du cout IA, etaient appelables sans
        // aucune borne : il suffisait d'un `ville` valide pour les rejouer.
        if (phase !== 'analyse') {
          const global = await countToday(null, null);
          if (global >= MAX_GLOBAL_PER_DAY * 2) {
            send({ type: 'error', kind: 'quota', message: 'Le quota de démonstrations du jour est atteint.' });
            clearInterval(heartbeat);
            controller.close();
            return;
          }
        }
        if (phase === 'ai') {
          await runAi(send, step, villeParam, runState);
        } else if (phase === 'locate') {
          await runLocate(send, step, villeParam, runState);
        } else if (phase === 'media') {
          await runMedia(send, step, villeParam, runState);
        } else if (phase === 'redact') {
          await runRedact(send, step, villeParam, runState);
        } else if (phase === 'create') {
          await runCreate(send, step, villeParam, runState);
        } else {
          // Idempotence / reprise :
          //  - carte prête -> on la montre (on n'y touche plus : sécurité clients)
          //  - brouillon RÉCENT (< 15 min, génération en cours) -> reprise
          //  - échec, ou brouillon ancien/abandonné -> on repart de ZÉRO (aucun
          //    verrou : une commune non terminée doit toujours être relançable)
          /* Relance volontaire : `regen=1` refait le recensement d'une commune
             deja generee au lieu d'ouvrir l'espace existant. L'adresse de
             l'espace ne change pas, ses fiches sont remplacees (runCreate fait
             deja le menage avant d'inserer). C'est ce qui permet de remontrer
             une commune apres une amelioration du systeme, et de rafraichir un
             espace de prospection sans changer le lien deja envoye. */
          const regen = url.searchParams.get('regen') === '1';
          const already = await getInstance({ commune_insee: insee });
          const RESUME = { 'draft-sources': 'ai', 'draft-ai': 'locate', 'draft-locate': 'media', 'draft-media': 'redact', 'draft': 'create' };
          // Une phase interrompue en plein vol laisse un statut de transit
          // (verrou de runPhase). On la rejoue depuis son etat d'entree.
          const REPRISE_TRANSIT = {
            'running-draft-ai': ['draft-sources', 'ai'],
            'running-draft-locate': ['draft-ai', 'locate'],
            'running-draft-media': ['draft-locate', 'media'],
            'running-draft': ['draft-media', 'redact'],
          };
          const ageMin = ageDuBrouillonMin(already);
          const transit = already && ageMin < 15 ? REPRISE_TRANSIT[already.status] : null;
          /* Un verrou frais est tenu par une invocation vivante, celle que le
             serveur a relayee apres le depart du visiteur : on l'y renvoie, la
             phase lui repondra d'attendre. Un verrou rassis, lui, se relache. */
          if (transit && !verrouVivant(already)) {
            await updateInstance(already.ville, { status: transit[0] });
            already.status = transit[0];
          }
          const phaseEnCours = RESUME[already?.status] || transit?.[1];

          /* Une carte EN LIGNE dont la dernière régénération n'a pas abouti.
             La relance efface la ligne d'état et repart en brouillon, mais
             l'espace existant reste publié jusqu'à la création qui le
             remplace. Quand la relance échoue ou que le visiteur ferme
             l'onglet, la ligne restait en brouillon et chaque visite suivante
             regénérait de zéro au lieu de montrer la carte publiée : relevé le
             05/12/2026 sur onze espaces, dont Lyon, Villeurbanne, Rouen et
             Thoiry. Une commune dont l'espace a des fiches, sans génération en
             cours, redevient donc une carte prête. `regen=1` relance toujours. */
          const enCours = Boolean(phaseEnCours) && ageMin < 15;
          if (already && already.status !== 'ready' && !enCours && !regen) {
            const enLigne = await fichesDeLEspace(already.ville, 'id').catch(() => []);
            if (enLigne.length) {
              console.log(`[demo-generate] ${already.ville} : relance inaboutie (statut ${already.status}), la carte publiée est rendue (${enLigne.length} fiches)`);
              await updateInstance(already.ville, { status: 'ready', payload: null, projects_count: enLigne.length });
              already.status = 'ready';
            }
          }

          if (already?.status === 'ready' && !regen) {
            step('resolve', 'done', 'Commune reconnue', already.commune_nom);
            step('exists', 'done', 'Espace déjà généré', 'Reconstruction sous vos yeux');
            const rejeu = await lireRejeu(already.ville).catch((e) => {
              console.warn(`[demo-generate] rejeu indisponible pour ${already.ville} :: ${e?.message}`);
              return null;
            });
            if (rejeu?.items.length) send({ type: 'replay', ...rejeu });
            send({
              type: 'done',
              url: `/?city=${already.ville}`,
              ville: already.ville,
              communeNom: already.commune_nom,
              communeInsee: already.commune_insee,
              existing: true,
            });
          } else if (enCours && !regen) {
            step('resolve', 'done', 'Commune reconnue', already.commune_nom);
            step('exists', 'done', 'Analyse déjà engagée', 'Reprise là où elle s\'était arrêtée');
            send({ type: 'phase', next: phaseEnCours, ville: already.ville });
          } else {
            // Échec, brouillon abandonné, ou relance volontaire : on efface la
            // ligne d'état pour repartir proprement. Le journal demo_runs, lui,
            // conserve la trace de la tentative précédente.
            if (already) {
              console.log(`[demo-generate] ${regen ? 'relance demandée' : 'redémarrage de zéro'} pour ${insee} (ancien statut ${already.status}, ${Math.round(ageMin)} min)`);
              await deleteWhere('demo_instances', { ville: `eq.${already.ville}` });
            }
            const ipHash = (await sha256Hex(context?.ip || 'inconnu')).slice(0, 24);
            /* Sans clé service (netlify dev ne transmet pas les valeurs
               secrètes), cette invocation ne peut ni voir qu'une commune a déjà
               son espace (l'idempotence est aveugle : on regénère), ni créer
               l'espace en fin de parcours. Le dire MAINTENANT : découvert après
               trois minutes d'analyse, ce mode local passe pour une panne. */
            if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
              // L'ecran reste muet sur ce mode : seul le journal en parle,
              // et le message de fin explique pourquoi aucun espace n'existe
              console.warn('[demo-generate] clé service Supabase absente : idempotence et création d\'espace désactivées (poser SUPABASE_SERVICE_ROLE_KEY dans .env pour retrouver le comportement de production)');
            }
            const kioskOk = process.env.DEMO_KIOSK_KEY
              && url.searchParams.get('k') === process.env.DEMO_KIOSK_KEY;
            // Avant de compter : le journal doit dire la verite sur les runs
            // qu'aucune invocation ne tient plus.
            await sweepStaleRuns();
            const [byIp, global] = await Promise.all([countToday('ip_hash', ipHash), countToday(null, null)]);
            /* La cle de kiosque leve les DEUX plafonds, pas seulement celui par
               adresse. Elle est secrete et n'est jamais publiee, donc le
               garde-fou qui protege la demo ouverte reste entier ; en revanche
               un lot de generations mene depuis un poste connu se faisait
               couper net au quatre-vingtieme run. Le plafond absolu, lui, ne
               bouge pas : il continue de bloquer toutes les phases au double de
               la limite, cle ou pas. */
            const plafondAtteint = kioskOk
              ? false
              : (global >= MAX_GLOBAL_PER_DAY || byIp >= MAX_PER_IP_PER_DAY);
            if (plafondAtteint) {
              send({ type: 'error', kind: 'quota', message: 'Le quota de démonstrations du jour est atteint.' });
            } else {
              // Le run est ouvert AVANT le recensement : une commune introuvable
              // ou sans sources exploitables laisse ainsi une trace, alors
              // qu'elle disparaissait totalement du système.
              runState.id = await createRun({
                commune_insee: insee,
                commune_nom: already?.commune_nom || '',
                ip_hash: ipHash,
                kiosk: Boolean(kioskOk),
                regen: Boolean(regen && already),
                phase: 'sources',
              });
              await runSources(send, step, insee, ipHash, runState);
            }
          }
        }
      } catch (err) {
        console.error(`[demo-generate] ERREUR phase=${phase} cible=${villeParam || insee} ::`, err?.stack || err?.message || err);
        runState.crashMessage = String(err?.message || err).slice(0, 300);
        /* Le motif est consigne MEME quand la reprise reste possible.
           Sans cela, une phase qui echoue laissait une ligne `running` muette,
           impossible a distinguer d'un onglet ferme : c'est ce qui a rendu
           Villeurbanne indechiffrable (5 tentatives, aucune erreur en base,
           une heure a reconstituer ce qu'une colonne aurait dit). Le run n'est
           pas CLOS ici, la reprise doit pouvoir aboutir ; on l'annote. */
        if (runState.id) {
          await patchRun(runState.id, { error_message: `phase=${phase} :: ${runState.crashMessage}` });
        }
        // Anti-boucle : au-dela de MAX_PHASE_ATTEMPTS echecs sur une meme phase,
        // on declare l'instance en echec pour ne plus la relancer indefiniment
        let retryable = true;
        if (villeParam) {
          try {
            // Compteur PAR PHASE : deux erreurs transitoires sur des phases
            // differentes ne doivent pas s'additionner pour tuer la generation
            const key = `_attempts_${phase}`;
            const inst = await getInstance({ ville: villeParam });
            const attempts = ((inst?.payload && inst.payload[key]) || 0) + 1;
            console.warn(`[demo-generate] echec phase=${phase} tentative ${attempts}/${MAX_PHASE_ATTEMPTS} sur ${villeParam}`);
            if (attempts >= MAX_PHASE_ATTEMPTS) {
              // Echec transitoire repete (429, reseau...) : on arrete la boucle de
              // reprise pour cette session SANS verrouiller la commune (pas de
              // status 'failed') ; compteur remis a zero pour un futur essai.
              // Le verrou 7 jours reste reserve aux sources insuffisantes (runPhase).
              if (inst?.payload) await updateInstance(villeParam, { payload: { ...inst.payload, [key]: 0 } });
              retryable = false;
              console.error(`[demo-generate] ${villeParam} : arret des reprises apres ${attempts} echecs sur phase=${phase} (commune NON verrouillee)`);
            } else if (inst?.payload) {
              await updateInstance(villeParam, { payload: { ...inst.payload, [key]: attempts } });
            }
          } catch (e2) {
            console.error('[demo-generate] anti-boucle KO ::', e2?.message);
          }
        }
        send({
          type: 'error',
          message: retryable
            ? 'Un imprévu est survenu pendant la génération. Nouvelle tentative...'
            : "La génération n'a pas pu aboutir pour cette commune. Réessayez plus tard, ou passez nous voir pour une démo guidée.",
          retryable,
          // Motif technique court (visible en console pour comprendre l'echec)
          debug: `phase=${phase} :: ${String(err?.message || err).slice(0, 200)}`,
        });
      } finally {
        /* Cloture du journal. Trois issues possibles pour une invocation :
           - elle a livre l'espace : runCreate a deja clos le run ;
           - elle passe la main a la phase suivante : le run reste ouvert, c'est
             normal, la phase suivante le reprendra ;
           - elle s'arrete sur une erreur DEFINITIVE : c'est ici qu'on la
             consigne. Les erreurs rejouables ne closent rien, la reprise doit
             pouvoir aboutir.
           Un run laisse en `running` sans suite est lui-meme une information :
           c'est le visiteur qui a ferme l'onglet. */
        /* La page est partie avant l'annonce de la suite : le serveur la
           relaie lui-meme, la carte sera prete au retour du visiteur. */
        const suite = runState.pageQuittee && !runState.definitif
          ? relaisSuivant(runState.issue, { phase, ville: villeParam, relais, essai })
          : null;
        if (runState.pageQuittee && !relais && runState.id) {
          await patchRun(runState.id, { error_message: `page quittee pendant la phase ${phase}${suite ? ', generation poursuivie par le serveur' : ''}` });
        }
        const relaye = suite ? await relayer(adresseDuRelais(url.origin, suite)) : false;
        if (relaye) console.log(`[demo-generate] page partie : phase ${suite.phase} relayee par le serveur (${suite.relais})`);
        /* Rien ne reprendra ce run : une erreur definitive, une premiere
           invocation qui n'a rien transmis (le navigateur rouvrira un run neuf),
           ou une page partie sans relais possible. Sans cette cloture, le run
           restait `running` jusqu'au balayage d'une generation suivante. */
        const orphelin = runState.definitif
          || (phase === 'analyse' && !runState.issue.suite)
          || (runState.pageQuittee && !relaye && !runState.issue.occupe);
        if (runState.id && !runState.closed && orphelin) {
          runState.closed = true;
          await closeRun(runState.id, 'failed', {
            phase: runState.pageQuittee && !runState.definitif ? 'abandon' : phase,
            error: runState.crashMessage || runState.lastError || (runState.pageQuittee ? `page quittee pendant la phase ${phase}` : null),
            startedAt: runState.startedAt,
          });
        }
        clearInterval(heartbeat);
        try { controller.close(); } catch { /* déjà fermé */ }
      }
    },
    cancel: raccroche,
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': 'https://openprojets.com',
    },
  });
};

export const config = { path: '/api/demo-generate' };
