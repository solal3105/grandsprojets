/* ============================================================================
   LA PHASE DE LOCALISATION

   Chaque projet posé sur la carte, du répertoire des lieux à l'adresse, par
   tranches bornées, sans doublon.
   ============================================================================ */

import { recetteOuverteBornee } from './donnees-ouvertes.mjs';
import { AFFINAGE_BUDGET_MS, affinerLesEmprises } from './emprises.mjs';
import { AVEC_NUMERO_RE, banGeocode, locationQueries, nominatimLookup } from './geocodage.mjs';
import {
  allegerLaGeometrie, centroidOf, fusionnerGeometries, haversineM, pointDeCroisement,
} from './geometrie.mjs';
import { RATTACHEMENT_TIMEOUT_MS, rattacherAuxLieux } from './rattachement.mjs';
import { CARTE_COURTE, messageCarteCourte, messageSansProjet, PHASE_BUDGET_MS } from './reglages.mjs';
import { repertoireDe } from './repertoire.mjs';
import { distinctiveWords, hostOf, inChunks, motsSignificatifs } from './texte.mjs';

/* Phase LOCALISATION.

   Quatre étages, dans l'ordre :
   1. le répertoire des lieux nommés de la commune, relevé une seule fois dans
      la BD TOPO (voir releverLeRepertoire) ;
   2. le rattachement de chaque projet à l'un de ces lieux, par l'IA, en un
      appel découpé en lots parallèles ;
   3. l'assemblage : la vraie géométrie du lieu désigné, ou l'adresse BAN
      quand la source donne un numéro, puisqu'un numéro désigne un bâtiment et
      non la rue entière ;
   4. Nominatim, borné à dix requêtes, pour les lieux que la source écrit mais
      que le répertoire ne nomme pas (bâtiments, lieux de culte) ;
   5. la BAN sur les formulations du projet, pour les projets que l'IA n'a pas
      pu juger.
   Ce qui n'a toujours pas de lieu est écarté.

   Elle est DECOUPEE EN TRANCHES : chaque invocation travaille pendant un
   budget borne puis rend la main ; le client rappelle la meme phase, qui
   reprend a son etape. Le releve du repertoire et l'appel a l'IA tiennent
   chacun dans une tranche, l'affinage final dans la sienne.

   Elle parle AU FIL DE L'EAU : chaque projet part a l'ecran des qu'il est
   place, apres un dedoublonnage incremental qui n'affiche jamais une punaise
   absente de la carte finale. */
/* Nombre de projets REELLEMENT poses sur la carte en dessous duquel la reserve
   d'avis se rouvre. La cible des marches (MARCHES_CIBLE, analyse.mjs) compte
   des projets attestes ; entre les deux, le geocodage en retire une partie. */
const RESERVE_PLANCHER = 8;

/* Les methodes de localisation, toutes precises. Le niveau « quartier
   identifie » a ete retire avec l'etage IRIS : une emprise de secteur
   statistique n'est pas la position d'un projet. */
export const METHOD_LABELS = {
  emprise: 'emprise réelle trouvée',
  trace: 'tracé réel trouvé',
  adresse: 'adresse précise',
  perimetre: 'périmètre officiel trouvé',
  lieu: 'lieu-dit officiel',
};

/* Deux fiches designent-elles le MEME chantier ?
   L'ancien test « deux points a moins de 250 m qui partagent UN mot distinctif »
   supprimait des projets reels : « Reamenagement de l'avenue Berthelot » et
   « Residence Berthelot » a 200 m partagent « berthelot », et la residence
   disparaissait sans un mot. On exige donc soit deux mots communs, soit un seul
   mot mais a tres courte distance, ou le doute n'existe plus. */
function memeChantier(a, b, distanceM) {
  if (distanceM > 250) return false;
  const communs = distinctiveWords(b.title).filter((w) => distinctiveWords(a.title).includes(w));
  if (communs.length >= 2) return true;
  return communs.length === 1 && distanceM < 80;
}
/* Deux fiches ne peuvent pas occuper le meme point : au-dela d'un projet, une
   position partagee est un repli du geocodeur, pas l'adresse du chantier. */
const POSITION_MIN_M = 45;
// Filet anti-boucle : au-dela, on finalise avec ce qu'on a plutot que de
// rappeler la phase indefiniment.
const GEO_MAX_TOURS = 14;
/* L'appel a l'IA ne part que s'il peut finir dans la tranche ; sinon il
   ouvre la suivante, qui commence avec un budget entier. */
const RATTACHEMENT_DEPART_MAX_MS = PHASE_BUDGET_MS - RATTACHEMENT_TIMEOUT_MS;
// Requetes Nominatim au plus par generation (une par seconde : dix secondes)
const NOMINATIM_MAX = 10;
// Un lot que l'IA n'a pas pu traiter est retente une fois a la tranche suivante.
const RATTACHEMENT_REPRISES = 1;
const GEO_VERSION = 2;

/* Brouillon ecrit par une version anterieure du code.
   L'etat de la phase voyage en base entre les tranches, et une mise en
   production peut tomber au milieu d'une generation. Un etat des anciens
   etages (annuaire d'adresses projet par projet) garde ses projets deja
   situes et renvoie ceux qui restent au repertoire ; les champs absents sont
   recrees, sinon un `.push` sur `undefined` fait echouer la reprise. */
export function migrerEtatGeo(geo) {
  if (!geo) return geo;
  for (const k of ['titresFusionnes', 'titresSuperposes', 'titresAbandonnes', 'reste']) {
    if (!Array.isArray(geo[k])) geo[k] = [];
  }
  if (geo.version !== GEO_VERSION) {
    geo.version = GEO_VERSION;
    geo.etape = 'repertoire';
    geo.aTester = geo.reste.slice();
    delete geo.curseur;
    delete geo.lieuxIa;
  }
  if (!Array.isArray(geo.aTester)) geo.aTester = geo.reste.slice();
  if (!geo.choix) geo.choix = {};
  if (!geo.reprisesIa) geo.reprisesIa = 0;
  return geo;
}

const methodeDe = (g) => (/Line/.test(g.type) ? 'trace' : /Polygon/.test(g.type) ? 'emprise' : 'lieu');
// Les projets que l'IA a jugés : ceux-là ne repassent pas par la BAN (voir l'étage 4)
const jugeParLIa = (geo, i) => !!geo.choix?.[i];

export async function coreGeo(send, step, state) {
  const { projects, bbox } = state;
  const communeShim = {
    nom: state.commune.nom,
    code: state.commune.code,
    centre: { coordinates: [state.commune.lng, state.commune.lat] },
  };

  // Etat de la phase, serialisable : il voyage d'une tranche a l'autre
  const geo = state.geo || (state.geo = {
    version: GEO_VERSION,
    etape: 'repertoire',
    // Indices des projets que l'etape en cours doit traiter
    aTester: projects.map((_, i) => i),
    // Indices encore sans position, tous etages confondus
    reste: projects.map((_, i) => i),
    /* Le repertoire compact : { n: nom, t: nature, c: couche, k: cle }. Ses
       geometries ne voyagent pas, elles sont relues par cle (repertoireDe). */
    lieux: null,
    // Reponse de l'IA par indice de projet : { lieux: [index], adresse: bool }
    choix: {},
    reprisesIa: 0,
    fusionnes: 0,
    superposes: 0,
    /* Les TITRES des projets ecartes, pas seulement leur nombre. L'ecran de
       generation les affiche : « voila ce que nous avons refuse de vous
       montrer, et pourquoi » est un argument, un compteur anonyme n'en est
       pas un. */
    titresFusionnes: [],
    titresSuperposes: [],
    /* Titres des projets restes sans emplacement AVANT une reouverture de la
       reserve de marches, qui remplace `geo.reste` par de nouveaux indices. */
    titresAbandonnes: [],
    tours: 0,
  });

  migrerEtatGeo(geo);
  state.located = state.located || [];
  geo.tours++;

  const premiereTranche = geo.tours === 1;
  if (premiereTranche) {
    step('geo', 'start', 'Localisation des projets', `${projects.length} projet(s) à situer parmi les lieux nommés des données nationales de l'IGN et les adresses officielles BAN`);
  } else {
    step('geo', 'start', 'Localisation des projets', `${state.located.length} situé(s), ${geo.reste.length} en cours...`);
  }

  /* Accepte un projet localisé : dédoublonnage incrémental, puis émission
     immédiate. Rend true si le projet a rejoint la carte. */
  const accepter = (i, loc) => {
    /* Une emprise géante ne tient pas dans le brouillon relu à chaque tranche :
       elle est simplifiée, et ne retombe en point que si la simplification ne
       suffit pas. */
    const allegee = allegerLaGeometrie(loc.geometry);
    const c = centroidOf(loc.geometry);
    loc.geometry = allegee || { type: 'Point', coordinates: [c.lng, c.lat] };
    const projet = { ...projects[i], ...loc };

    for (const deja of state.located) {
      const d = haversineM(centroidOf(deja.geometry), c);
      if (memeChantier(deja, projet, d)) {
        geo.fusionnes++;
        geo.titresFusionnes.push(projet.title);
        return false;
      }
      /* Une position DÉJÀ OCCUPÉE n'est pas celle de ce projet-ci.
         Mesuré sur Saint-Denis (974) : CINQ fiches avaient atterri sur
         exactement le même polygone, à la sixième décimale près. Ce n'étaient
         pas cinq projets voisins, mais cinq avis de marché sans lieu propre
         (« bâtiments communaux », « les écoles », « les cimetières »,
         « voiries ») rabattus sur le même repli. Un emplacement partagé par
         plusieurs projets n'est la position d'aucun. Le projet est donc
         écarté, et compté comme « emplacement non vérifiable ». */
      if (d < POSITION_MIN_M) {
        geo.superposes++;
        geo.titresSuperposes.push(projet.title);
        return false;
      }
    }

    state.located.push(projet);
    send({
      type: 'geo-item',
      title: projet.title,
      method: projet.method,
      label: METHOD_LABELS[projet.method],
      category_slug: projet.category_slug,
      lat: c.lat,
      lng: c.lng,
      geometry: projet.geometry.type !== 'Point' ? projet.geometry : null,
      // La PREUVE : la phrase exacte relevée dans la source, et d'où elle vient.
      quote: String(projet.evidence_quote || '').slice(0, 220),
      media: hostOf(projet.source_url) || '',
      sources: (projet.sources || []).map((s) => s.type),
    });
    return true;
  };

  const retirerDuReste = (i) => {
    const k = geo.reste.indexOf(i);
    if (k >= 0) geo.reste.splice(k, 1);
  };

  const t0 = Date.now();
  const ecoule = () => Date.now() - t0;
  const budgetEpuise = () => ecoule() > PHASE_BUDGET_MS;

  const etapeSuivante = (nom) => {
    geo.etape = nom;
    geo.aTester = geo.reste.slice();
  };

  while (geo.etape !== 'final' && !budgetEpuise() && geo.tours <= GEO_MAX_TOURS) {
    /* Etage 1 : le repertoire. Indisponible (Geoplateforme muette), la phase
       se rabat sur la BAN seule plutot que de tout ecarter. */
    if (geo.etape === 'repertoire') {
      if (!geo.lieux) {
        /* La recette de l'open data est jugée une seule fois, pendant que le
           relevé de l'IGN tourne : les deux tiennent ensemble dans la tranche.
           Elle reste ensuite dans l'état, pour que les tranches suivantes
           relisent les mêmes lieux sans refaire juger l'IA. */
        if (geo.recetteOuverte === undefined) {
          const [recette] = await Promise.all([
            recetteOuverteBornee(state.commune.code),
            repertoireDe(state.commune.code).catch(() => null),
          ]);
          geo.recetteOuverte = recette;
        }
        try {
          /* Une seconde chance apres une pause : le repertoire porte presque
             toute la localisation, et une coupure de quelques secondes (DNS
             muet, Geoplateforme saturee) suffisait a vider la carte. Mesure
             le 10/11/2026 : 48 projets attestes a Noyal, aucun situe. */
          const rep = await repertoireDe(state.commune.code, geo.recetteOuverte)
            .catch(async () => { await new Promise((ok) => setTimeout(ok, 3000)); return repertoireDe(state.commune.code, geo.recetteOuverte); });
          geo.lieux = rep.lieux;
        } catch (e) {
          console.warn(`[demo-generate] répertoire des lieux indisponible pour ${state.commune.nom} :: ${e?.message}`);
          geo.lieux = [];
        }
      }
      if (!geo.lieux.length) { etapeSuivante('ban'); continue; }
      const operations = geo.lieux.filter((l) => l.c === 'operation').length;
      step('geo', 'start', 'Localisation des projets', `${geo.lieux.length} lieux nommés de la commune relevés${operations ? `, dont ${operations} opération(s) d'aménagement publiées par les collectivités` : ''}, rattachement de ${geo.reste.length} projet(s)...`);
      etapeSuivante('rattachement');
      continue;
    }

    // Etage 2 : l'IA rattache les projets aux lieux du repertoire
    if (geo.etape === 'rattachement') {
      if (!geo.aTester.length) { geo.etape = 'assemblage'; geo.aTester = geo.reste.slice(); continue; }
      if (ecoule() > RATTACHEMENT_DEPART_MAX_MS) break;
      const res = await rattacherAuxLieux(state.commune, geo.lieux, projects, geo.aTester);
      const echoues = [];
      for (const i of geo.aTester) {
        const r = res.get(i);
        if (r) geo.choix[i] = r; else echoues.push(i);
      }
      if (echoues.length && geo.reprisesIa < RATTACHEMENT_REPRISES) {
        geo.reprisesIa++;
        geo.aTester = echoues;
        break;
      }
      geo.etape = 'assemblage';
      geo.aTester = geo.reste.slice();
      continue;
    }

    /* Etage 3 : l'assemblage. La geometrie du lieu designe, ou l'adresse BAN
       quand la source donne un numero que l'IA confirme comme celui du projet
       et que le lieu designe n'est qu'une voie (ou rien) : un numero designe
       un batiment, pas la rue entiere. */
    if (geo.etape === 'assemblage') {
      let rep;
      try { rep = await repertoireDe(state.commune.code, geo.recetteOuverte); } catch (e) {
        console.warn(`[demo-generate] répertoire des lieux à relire indisponible :: ${e?.message}`);
        etapeSuivante('ban');
        continue;
      }
      const lot = geo.aTester.slice();
      const adresses = await inChunks(lot, 8, async (i) => {
        const p = projects[i];
        if (!geo.choix[i]?.adresse || !AVEC_NUMERO_RE.test(String(p.address || ''))) return null;
        return banGeocode(p.address, communeShim, bbox);
      });
      lot.forEach((i, k) => {
        if (!geo.reste.includes(i)) return;
        const choix = geo.choix[i];
        const noms = (choix?.lieux || []).map((x) => geo.lieux[x]).filter(Boolean);
        const geoms = noms.map((l) => rep.geometries.get(l.k));
        const angle = choix?.croisement && geoms.every(Boolean) ? pointDeCroisement(geoms[0], geoms[1]) : null;
        const g = angle || fusionnerGeometries(geoms);
        const adresse = adresses[k];
        /* Le contour d'une opération publiée par la collectivité est son
           périmètre officiel, et l'écran le dit comme tel. */
        const perimetre = !angle && g && /Polygon/.test(g.type) && noms[0]?.c === 'operation';
        let loc = null;
        if (adresse && (!g || /Line/.test(g.type))) loc = adresse;
        // L'angle de deux rues est une adresse, pas un lieu-dit : il en prend le libellé à l'écran.
        else if (g) loc = { geometry: g, method: angle ? 'adresse' : perimetre ? 'perimetre' : methodeDe(g), lieu_repertoire: noms.map((l) => l.n).join(angle ? ' x ' : ' + ') };
        if (process.env.DEMO_DUMP) {
          console.log(`[demo-geo] "${projects[i].title}" « ${choix?.situation || ''} » -> ${loc ? `${loc.lieu_repertoire || `adresse ${projects[i].address}`} (${loc.method})` : 'aucun lieu'}`);
        }
        if (loc) { retirerDuReste(i); accepter(i, loc); }
      });
      /* Ce que le répertoire ne nomme pas, mais dont la source écrit le lieu,
         passe au dernier recours Nominatim (étage 4). Le lieu interrogé est
         la « situation » que l'IA a recopiée de la source, jamais le titre. */
      geo.etape = 'nominatim';
      geo.aTester = geo.reste
        .filter((i) => motsSignificatifs(geo.choix[i]?.situation || '', state.commune.nom).size > 0)
        .slice(0, NOMINATIM_MAX);
      continue;
    }

    /* Etage 4, Nominatim : un dernier recours, borné. La BD TOPO ne nomme ni
       les bâtiments ni la plupart des lieux de culte. Mesuré le 10/11/2026 :
       sans cet étage, l'église Saint-Christophe de Faugères et la Maison
       Ricard de Saint-Genis-Laval, situées par OpenStreetMap dans la version
       précédente, restaient sans emplacement. Une requête par seconde, imposée
       par sa politique d'usage, et au plus NOMINATIM_MAX requêtes par
       génération : l'étage ne peut plus occuper la moitié de la durée. */
    if (geo.etape === 'nominatim') {
      const i = geo.aTester.shift();
      if (i === undefined) { etapeSuivante('ban'); continue; }
      if (!geo.reste.includes(i)) continue;
      const hit = await nominatimLookup(geo.choix[i].situation, communeShim, bbox);
      if (process.env.DEMO_DUMP) console.log(`[demo-geo] nominatim « ${geo.choix[i].situation} » -> ${hit ? `${hit.method} ${hit.geometry.type}` : 'rien'}`);
      if (hit) { retirerDuReste(i); accepter(i, { ...hit, lieu_repertoire: `OpenStreetMap : ${geo.choix[i].situation}` }); }
      continue;
    }

    /* Etage 5, BAN sur les formulations du projet : officielle, scopee sur la
       commune, sans quota, en parallele. Elle ne sert qu'aux projets que l'IA
       n'a pas pu juger (repertoire ou IA indisponibles). Un projet pour lequel
       l'IA a repondu « aucun lieu » n'y passe pas : la BAN ne connait que des
       voies et des numeros, que le repertoire contient deja, et elle reprenait
       justement ce que l'IA avait ecarte. Mesure a Noyal (10/11/2026) : la
       « rue de Vern », adresse de la salle d'une reunion publique, devenait
       l'emplacement de l'operation Coeur de Ville, a 261 m de son perimetre. */
    if (geo.etape === 'ban') {
      geo.aTester = geo.aTester.filter((i) => !jugeParLIa(geo, i));
      const lot = geo.aTester.splice(0, 8);
      if (!lot.length) { geo.etape = 'final'; continue; }
      const trouves = await inChunks(lot, 8, async (i) => {
        for (const q of locationQueries(projects[i], state.commune.nom)) {
          const hit = await banGeocode(q, communeShim, bbox);
          if (hit) return { i, hit };
        }
        return null;
      });
      for (const r of trouves) {
        if (r && geo.reste.includes(r.i)) { retirerDuReste(r.i); accepter(r.i, r.hit); }
      }
      continue;
    }
  }

  /* Budget epuise mais travail inacheve : on rend la main, la tranche suivante
     reprend exactement ou celle-ci s'arrete. L'affinage final a lui aussi sa
     tranche quand celle-ci n'a plus de quoi le tenir. */
  const resteAFaire = geo.etape !== 'final' || ecoule() > PHASE_BUDGET_MS - AFFINAGE_BUDGET_MS;
  if (resteAFaire && geo.tours < GEO_MAX_TOURS) {
    step('geo', 'done', 'Localisation en cours', `${state.located.length} projet(s) situé(s) jusqu'ici`);
    state.__continue = true;
    return state;
  }
  delete state.__continue;

  /* FILET : la réserve des marchés publics.
     Les avis écartés plus haut l'ont été sur le nombre de projets ATTESTÉS, pas
     sur le nombre de projets qui atterrissent vraiment sur la carte. Quand le
     géocodage fait fondre la liste, on rouvre la réserve plutôt que de livrer
     une carte vide alors qu'il restait de la matière. Une seule fois, et
     seulement en dessous du plancher : rouvrir en boucle reviendrait à annuler
     l'arbitrage. */
  /* La réouverture exige qu'il reste un tour pour travailler : sans cette
     condition, la tranche suivante sort de la boucle sans rien tenter et
     l'écran annonce comme « emplacement non vérifiable » des avis auxquels on
     n'a jamais posé la question. */
  if (state.located.length < RESERVE_PLANCHER
    && state.marchesReserve?.length
    && !geo.reserveUtilisee
    && geo.tours < GEO_MAX_TOURS) {
    const reserve = state.marchesReserve;
    state.marchesReserve = [];
    geo.reserveUtilisee = true;
    console.log(`[demo-generate] ${state.located.length} projet(s) situé(s) : réouverture de ${reserve.length} avis de marché mis en réserve`);
    /* L'écran annonçait ces avis comme écartés : ils ne le sont plus. Un compte
       à zéro efface la mention, sinon le visiteur lirait « avis écartés »
       pendant que les épingles de ces mêmes avis se posent sous ses yeux. */
    send({ type: 'rejected', kind: 'marche', count: 0 });
    state.stats.marches_ecartes = 0;
    /* Les projets restés sans emplacement sont MÉMORISÉS avant d'écraser le
       reste : `geo.reste` est leur seul porteur, et la réouverture le remplace
       par les indices de la réserve. Sans cette copie, une carte à six projets
       sur vingt annonçait ensuite « trois écartés » et n'en nommait aucun des
       quatorze vrais. Ce qu'on refuse est un argument à condition de dire vrai. */
    geo.titresAbandonnes.push(...geo.reste.map((i) => projects[i].title));
    const depart = projects.length;
    projects.push(...reserve);
    /* On repart uniquement sur les nouveaux venus, depuis le répertoire : il
       est déjà relevé, la tranche suivante passe donc tout de suite à l'IA. */
    geo.etape = 'repertoire';
    geo.reste = reserve.map((_, k) => depart + k);
    geo.aTester = geo.reste.slice();
    geo.reprisesIa = 0;
    step('geo', 'done', 'Localisation en cours', `${state.located.length} projet(s) situé(s), reprise sur les marchés publics`);
    state.projects = projects;
    state.__continue = true;
    return state;
  }
  // La réserve n'a plus de raison d'être : elle ne doit pas voyager davantage.
  state.marchesReserve = [];

  /* Les projets qu'on ne sait pas situer, meme a la maille du quartier, sont
     RETIRES. Ils etaient auparavant poses a une position calculee autour du
     centre-ville, indiscernable d'une vraie punaise : une carte qui invente des
     emplacements devant un elu qui connait sa commune coute plus cher qu'une
     carte moins fournie. */
  const located = state.located;
  /* Un projet ecarte pour position DEJA OCCUPEE est bien un projet dont on ne
     connait pas l'emplacement : le geocodeur lui a rendu le repli d'un autre.
     Il rejoint donc les non localisables, ce qui est exact. */
  const abandonnes = geo.reste.length + geo.titresAbandonnes.length + geo.superposes;

  /* Seul le vide arrete la generation : sans un projet situe, il n'y a rien a
     poser sur la carte. Un ou deux projets, eux, font une carte courte, pas un
     echec. */
  if (!located.length) {
    send({ type: 'error', kind: 'sans-projet', message: messageSansProjet(state.commune.nom) });
    return null;
  }

  const affines = await affinerLesEmprises(state.commune, located, bbox).catch((e) => {
    console.warn(`[demo-generate] affinage des emprises impossible :: ${e?.message}`);
    return 0;
  });
  if (affines) console.log(`[demo-generate] ${affines} emprise(s) affinée(s) par les données nationales`);

  /* Le compte devient DEFINITIF ici, le geocodage etant la derniere etape qui
     puisse reduire la liste. C'est donc le moment d'annoncer une carte courte :
     assez tot pour que les illustrations et la redaction restent a venir, et
     assez tard pour ne pas annoncer un nombre qui se contredirait ensuite. */
  const carteCourte = located.length < CARTE_COURTE;
  if (carteCourte) {
    send({ type: 'notice', message: messageCarteCourte(state.commune.nom, located.length) });
  }

  // Toutes les positions retenues sont precises : l'etage quartier n'existe plus
  const exacts = located.length;
  console.log(`[demo-generate] geo ${state.commune.nom}: ${located.length} situés, ${abandonnes} sans emplacement identifiable (dont ${geo.superposes} sur une position déjà occupée), ${geo.fusionnes} doublon(s) fusionné(s), ${geo.tours} tranche(s)`);
  step('geo', 'done', 'Projets localisés',
    `${located.length} projet(s) situé(s)${abandonnes ? `, ${abandonnes} écarté(s) faute d'emplacement identifiable` : ''}`);
  /* Ce qu'on REFUSE est un argument, à condition de dire vrai. Les doublons
     fusionnés ne sont PAS des « emplacements non vérifiables » : ils étaient
     parfaitement localisés, c'est le projet qui faisait doublon. Les compter
     ensemble revenait à mentir à l'écran sur le motif du rejet.
     Cet argument ne tient QUE sur une carte fournie : afficher cinq rejets
     au-dessus de deux projets retenus insiste sur ce qui manque au lieu de
     valoriser ce qui a été trouvé. Sur une carte courte, on se tait. */
  if (abandonnes && !carteCourte) {
    send({
      type: 'rejected',
      kind: 'position',
      count: abandonnes,
      // Les projets restes sans emplacement, plus ceux rabattus sur une
      // position deja prise : les deux relevent du meme motif.
      titles: [...geo.titresAbandonnes, ...geo.reste.map((i) => projects[i].title), ...geo.titresSuperposes].slice(0, 12),
    });
  }
  if (geo.fusionnes && !carteCourte) {
    send({ type: 'rejected', kind: 'doublon', count: geo.fusionnes, titles: geo.titresFusionnes.slice(0, 12) });
  }

  state.projects = [];
  state.geo = null;
  state.stats.verified = located.length;
  state.stats.precise = exacts;
  state.stats.abandonnes = abandonnes;
  state.stats.fusionnes = geo.fusionnes;
  state.stats.superposes = geo.superposes;
  return state;
}
