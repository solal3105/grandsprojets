/* ============================================================================
   LA PHASE DE CRÉATION

   L'espace de la commune matérialisé depuis le brouillon : logo, réseau de
   transport, illustrations, fiches, articles, dossiers et modules.
   ============================================================================ */

import { slugify } from '../../../../admin-src/src/lib/securite.js';
import { echeanceDeLInvocation } from '../demo-tranches.mjs';
import { SUPABASE_URL } from '../http.mjs';
import { serviceHeaders } from '../supabase-service.mjs';
import {
  CATEGORIE_TRANSPORTS, chargerReseau, NOM_COUCHE_TRANSPORTS, reseauEnGeojson,
  STYLE_COUCHE_TRANSPORTS, zoneParInsee,
} from '../transit-osm.mjs';
import {
  closeRun, deleteWhere, getInstance, insertRows, patchRun, updateInstance, uploadToStorage,
} from './base.mjs';
import { featuresDuProjet } from './geometrie.mjs';
import { couleurDepuisSvg, typeImageReel } from './logo.mjs';
import { CARTE_COURTE, CATEGORIES, CATEGORY_META } from './reglages.mjs';
import { FETCH_TIMEOUT_MS, fetchCapped, fetchWithTimeout, UA } from './reseau.mjs';
import { inChunks } from './texte.mjs';
import { AERIEN_OCTETS_MIN, estVueAerienne } from './vue-aerienne.mjs';

// Plafond de telechargement d'une illustration. Au-dela on ABANDONNE l'image :
// fetchCapped tronque, et une image tronquee s'affiche amputee.
const COVER_MAX_BYTES = 8000000;

/* Article du projet numero i, ou rien.
   Le repli positionnel `articles[i]` a ete retire : la liste d'articles est
   ordonnee mais TROUEE (un lot de redaction en echec est avale et rend []).
   Prendre le i-eme element d'une liste trouee posait l'article d'un projet sur
   la fiche d'un AUTRE. Une fiche sans article est un manque ; une fiche avec
   l'article du voisin est une faute qu'un elu voit en trois secondes. */
function articleDuProjet(articles, i) {
  return (articles || []).find((a) => a && a.index === i) || null;
}

/* ─── Phase CREATE : préparation, en étapes enregistrées ───

   La création téléchargeait les illustrations trois par trois (8 s chacune au
   plus), puis jusqu'à six candidats de logo (15 s chacun au plus) et le réseau
   de transport (15 s), d'un seul tenant : 53 s à Epagny Metz-Tessy le
   17/11/2026 pour treize fiches, et bien au-delà des 60 s pour une commune qui
   en a vingt-cinq dont le serveur répond lentement. Une invocation coupée
   recommençait tout. Ces téléchargements sont désormais des étapes
   enregistrées dans le brouillon dès qu'elles sont finies : une étape ne part
   que si sa durée maximale tient avant l'échéance (ou si l'invocation n'a
   encore rien fait), et une reprise repart de la première qui manque. La
   publication, qui ne parle qu'à notre base et à notre stockage, vient en
   dernier, dans une invocation qui a le temps de la mener d'un bout à l'autre. */
export const DUREES_DE_LA_CREATION = {
  // Trois illustrations téléchargées ensemble (8 s au plus) puis déposées
  illustrations: 12000,
  // Un candidat de logo (15 s au plus) puis son dépôt
  logo: 20000,
  // La requête du réseau (15 s au plus) puis son dépôt
  reseau: 20000,
  // Les fichiers des fiches cinq par cinq et les écritures en base
  publication: 25000,
};
const ILLUSTRATIONS_PAR_LOT = 3;

// Une illustration téléchargée et déposée dans notre stockage, ou null
async function installerLIllustration(send, ville, p, slug) {
  if (!p.coverSrc) return null;
  try {
    const img = await fetchCapped(p.coverSrc, { headers: UA }, FETCH_TIMEOUT_MS, COVER_MAX_BYTES, true);
    if (!img) return null;
    // fetchCapped TRONQUE au plafond au lieu d'abandonner : un PNG de 6,9 Mo
    // ressortait amputé de son dernier tiers, sans marqueur de fin, et
    // s'affichait à moitié vide. Mieux vaut aucune illustration qu'une image
    // coupée en deux sur la fiche.
    const declared = Number(img.headers.get('content-length') || 0);
    if (img.data.byteLength >= COVER_MAX_BYTES || (declared && declared > COVER_MAX_BYTES)) {
      console.warn(`[demo-generate] cover ignorée (trop lourde, ${declared || img.data.byteLength} octets) : ${p.title}`);
      return null;
    }
    /* Trou de couverture LOCAL dans la prise de vue aérienne. La sonde de la
       phase illustrations vérifie la commune, pas chaque parcelle : il reste
       des zones blanches ponctuelles, et le service les rend avec un code 200
       comme s'il n'y avait rien d'anormal. Une image uniforme se compresse en
       quelques kilo-octets là où une vraie vue en pèse cent à deux cents. */
    if (estVueAerienne(p.coverSrc) && img.data.byteLength < AERIEN_OCTETS_MIN) {
      console.warn(`[demo-generate] vue aérienne vide (${img.data.byteLength} octets) : ${p.title}`);
      return null;
    }
    const ct = img.headers.get('content-type') || 'image/jpeg';
    // L'extension suit le type réel : tout était nommé .jpg, y compris des PNG
    const ext = /png/.test(ct) ? 'png' : /webp/.test(ct) ? 'webp' : /gif/.test(ct) ? 'gif' : 'jpg';
    const url = await uploadToStorage(`demo/${ville}/${slug}-cover.${ext}`, img.data, ct);
    send({ type: 'cover-item', title: p.title });
    return url;
  } catch { return null; }

}

function candidatsDuLogo(mairie) {
  // L'icône du site ferme la cascade : elle n'est installée que si aucun logo
  // n'a pu l'être
  return [mairie.logoUrl, ...(mairie.logoCandidats || []), mairie.iconeUrl]
    .filter((u, i, tous) => u && tous.indexOf(u) === i)
    .slice(0, 6);
}

/* Un candidat de logo, téléchargé et déposé, ou null.

   Le logo est tenté sur TOUS les candidats retenus, pas seulement le
   meilleur. Une seule tentative, sans repli et sans trace, faisait perdre le
   logo sur un simple délai dépassé ou un refus passager du serveur de la
   mairie, alors que trois autres adresses attendaient. Relevé en base : 7
   espaces sur 27 sans logo, dont deux communes dont le logo se télécharge
   parfaitement quand on rejoue la séquence. */
async function installerLeLogo(ville, mairie, candidat, createItem) {
  try {
    // Délai propre, plus large que celui du moissonnage : c'est un fichier
    // unique et petit, pas une page de site à parcourir.
    const img = await fetchCapped(candidat, { headers: UA }, 15000, 4500000, true);
    if (!img) { console.warn(`[demo-generate] logo injoignable : ${candidat}`); return null; }
    /* Le type est lu dans les OCTETS, pas dans l'en-tête déclaré. Un serveur
       qui rend une page d'erreur en annonçant `image/png`, ou une image en
       annonçant `text/plain`, trompait le contrôle dans un sens comme dans
       l'autre. La signature binaire, elle, ne ment pas. */
    const vrai = typeImageReel(img.data);
    if (!vrai) {
      console.warn(`[demo-generate] logo rejeté (contenu non reconnu comme image) : ${candidat}`);
      return null;
    }
    const url = await uploadToStorage(`branding/${ville}/logo.${vrai.ext}`, img.data, vrai.ct);
    /* Un logo SVG porte ses couleurs en clair : quand ni le site ni le juge
       visuel (qui ne lit pas les SVG) n'ont donné la couleur de la commune,
       elle se lit dans le fichier lui-même. */
    if (!mairie.themeColor && vrai.ext === 'svg') {
      const couleur = couleurDepuisSvg(new TextDecoder('utf-8', { fatal: false }).decode(img.data));
      if (couleur) mairie.themeColor = couleur;
    }
    createItem(candidat === mairie.iconeUrl ? 'Icône du site installée, faute de logo' : 'Logo de la mairie installé');
    return url;
  } catch (e) {
    console.warn(`[demo-generate] logo échec sur ${candidat} :: ${e?.message}`);
    return null;
  }
}

/* Réseau de transport LOURD (métro, tram, funiculaire) : couche de données
   NATIVE de l'espace, construite depuis OpenStreetMap, couleur officielle
   portée par chaque tracé, affichée par défaut. Une seule ligne suffit :
   le tram d'une ville moyenne est précisément ce qu'on veut montrer. Un
   seul tour de service et un échec silencieux : le réseau est un bonus, il
   ne retarde ni ne fait échouer la création. « Refaire le recensement » le
   reconstruit, comme le reste de l'espace. Rend le fichier déposé et son
   nombre de lignes, ou null. */
async function installerLeReseau(ville, commune) {
  try {
    const data = await chargerReseau(zoneParInsee(commune.code), { timeoutMs: 15000, tours: 1 });
    const reseau = reseauEnGeojson(data);
    if (reseau.features.length < 1) return null;
    const url = await uploadToStorage(`layer/${ville}/transports.geojson`, JSON.stringify(reseau), 'application/json');
    return { url, lignes: reseau.features.length };
  } catch (e) {
    console.warn(`[demo-generate] réseau de transport indisponible pour ${ville} :: ${e?.message}`);
    return null;
  }
}

/**
 * L'étape de préparation à lancer maintenant, ou null s'il faut une autre
 * invocation (ou si la préparation est finie : `creation.etape` vaut alors
 * 'publication').
 */
export function etapeDeLaCreation(creation, resteMs, rienFait, durees = DUREES_DE_LA_CREATION) {
  if (creation.etape === 'publication') return null;
  return durees[creation.etape] <= resteMs || rienFait ? creation.etape : null;
}

/* Mène la préparation aussi loin que l'invocation le permet, en enregistrant
   le brouillon après chaque étape. Rend true quand la publication peut partir
   dans cette invocation. */
export async function preparerLaCreation(send, step, ville, payload, echeance, createItem) {
  const { located, mairie, commune } = payload;
  const creation = payload.creation
    || (payload.creation = { etape: 'illustrations', couvertures: [], logoEssais: 0, logoUrl: null, reseau: null });
  const slugs = located.map((p, i) => `${slugify(p.title)}-${i + 1}`);
  const candidats = candidatsDuLogo(mairie);
  let rienFait = true;
  for (;;) {
    const etape = etapeDeLaCreation(creation, echeance - Date.now(), rienFait);
    if (!etape) break;
    if (etape === 'illustrations') {
      const debut = creation.couvertures.length;
      const lot = located.slice(debut, debut + ILLUSTRATIONS_PAR_LOT);
      if (debut === 0) step('covers', 'start', 'Installation des illustrations');
      creation.couvertures.push(...await Promise.all(lot.map((p, k) => installerLIllustration(send, ville, p, slugs[debut + k]))));
      if (creation.couvertures.length >= located.length) creation.etape = 'logo';
    } else if (etape === 'logo') {
      if (creation.logoEssais < candidats.length) {
        creation.logoUrl = await installerLeLogo(ville, mairie, candidats[creation.logoEssais], createItem);
        creation.logoEssais++;
      }
      if (creation.logoUrl || creation.logoEssais >= candidats.length) {
        // Silencieux jusqu'ici : l'espace prenait le logo Open Projets et personne
        // ne savait que la commune en avait un.
        if (!creation.logoUrl) console.warn(`[demo-generate] AUCUN logo installé pour ${ville} (${candidats.length} candidat(s) essayé(s))`);
        creation.etape = 'reseau';
      }
    } else if (etape === 'reseau') {
      creation.reseau = await installerLeReseau(ville, commune);
      creation.etape = 'publication';
    }
    rienFait = false;
    await updateInstance(ville, { payload });
  }
  return creation.etape === 'publication' && (rienFait || DUREES_DE_LA_CREATION.publication <= echeance - Date.now());
}

/* ─── Phase CREATE : matérialisation du brouillon (invocation courte) ─── */

export async function runCreate(send, step, ville, runState) {
  const createItem = (label) => send({ type: 'create-item', label });
  const t0 = Date.now();

  const instance = await getInstance({ ville });
  if (!instance) {
    send({ type: 'error', message: 'Brouillon introuvable : relancez la génération.' });
    return;
  }
  if (runState && instance.payload?.run?.id) {
    runState.id = instance.payload.run.id;
    runState.startedAt = instance.payload.run.startedAt || runState.startedAt;
  }
  if (instance.status === 'ready') {
    send({ type: 'done', url: `/?city=${ville}`, ville, communeNom: instance.commune_nom, existing: true });
    return;
  }
  const { commune, mairie, stats, located, articles } = instance.payload || {};
  if (!commune || !located?.length) {
    send({ type: 'error', message: 'Brouillon incomplet : relancez la génération.' });
    return;
  }

  step('create', 'start', `Ouverture de l'espace de ${commune.nom}`);

  const echeance = echeanceDeLInvocation(runState?.debutInvocation ?? t0);
  if (!await preparerLaCreation(send, step, ville, instance.payload, echeance, createItem)) {
    // Préparation enregistrée jusqu'où le temps l'a permis : la suite dans une autre invocation
    send({ type: 'phase', next: 'create', ville });
    return;
  }
  const { creation } = instance.payload;

  // Rejouabilité : une reprise après échec partiel repart d'une base propre
  // (les anciens dossiers d'abord, ils référencent les fiches par FK)
  const previous = await (async () => {
    const url = new URL(`${SUPABASE_URL}/rest/v1/contribution_uploads`);
    url.searchParams.set('select', 'id');
    url.searchParams.set('ville', `eq.${ville}`);
    const r = await fetchWithTimeout(url.toString(), { headers: serviceHeaders() });
    return r.ok ? r.json() : [];
  })();
  if (previous.length) {
    await deleteWhere('consultation_dossiers', { contribution_id: `in.(${previous.map((p) => p.id).join(',')})` });
    await deleteWhere('contribution_uploads', { ville: `eq.${ville}` });
  }
  await deleteWhere('category_icons', { ville: `eq.${ville}` });

  const slugs = located.map((p, i) => `${slugify(p.title)}-${i + 1}`);
  const coverUrls = creation.couvertures;
  step('covers', 'done', 'Illustrations installées', `${coverUrls.filter(Boolean).length}/${located.length}`);

  step('publish', 'start', 'Publication des fiches');
  /* Le zoom d'ouverture de la carte est calculé ICI, avant les fichiers, parce
     que le seuil de visibilité d'une emprise en dépend directement : les deux
     doivent venir du même nombre, sinon ils divergeront à la première retouche
     du barème. Il sert ensuite tel quel au branding de la ville, plus bas. */
  const population = commune.population || 0;
  const zoom = population > 100000 ? 12 : population > 20000 ? 13 : population > 5000 ? 14 : 15;

  // Uploads geojson + markdown par lots (inChunks préserve l'ordre : rows[i] = located[i])
  const rows = await inChunks(located.map((p, i) => ({ p, i })), 5, async ({ p, i }) => {
    const slug = slugs[i];
    const fc = {
      type: 'FeatureCollection',
      features: featuresDuProjet(p.geometry, p.title, zoom, commune.lat),
    };
    const geojsonUrl = await uploadToStorage(`demo/${ville}/${slug}.geojson`, JSON.stringify(fc), 'application/json');

    let markdownUrl = null;
    const article = articleDuProjet(articles, i);
    if (article?.markdown) {
      const credit = p.coverCredit && coverUrls[i] ? `\n\n*Illustration : ${p.coverCredit}.*` : '';
      markdownUrl = await uploadToStorage(
        `demo/${ville}/${slug}.md`,
        new TextEncoder().encode(article.markdown + credit),
        'text/markdown; charset=utf-8'
      );
    }

    createItem(`Fiche publiée : ${p.title}`);
    return {
      ville,
      project_name: p.title,
      category: CATEGORIES[p.category_slug] || 'urbanisme',
      category_slug: p.category_slug,
      slug,
      description: p.description,
      official_url: p.source_url || null,
      geojson_url: geojsonUrl,
      cover_url: coverUrls[i],
      markdown_url: markdownUrl,
      tags: null,
      approved: true,
    };
  });
  const inserted = await insertRows('contribution_uploads', rows, { returning: true }) || [];

  const dossierRows = [];
  for (let i = 0; i < rows.length; i++) {
    const article = articleDuProjet(articles, i);
    if (!article?.markdown) continue;
    const contribution = inserted.find((c) => c.slug === rows[i].slug);
    for (const pdf of mairie.pdfs || []) {
      if (article.markdown.includes(pdf.url)) {
        dossierRows.push({
          project_name: rows[i].project_name,
          category: rows[i].category,
          title: pdf.label,
          pdf_url: pdf.url,
          contribution_id: contribution?.id || null,
        });
      }
    }
  }
  /* Dedoublonnage sur la cle de conflit AVANT l'insertion. Deux fiches portant
     le meme intitule, ou un meme PDF cite par deux articles, produisaient deux
     lignes de meme (project_name, pdf_url) dans un seul ordre SQL : Postgres
     refuse alors tout le lot (21000, « ON CONFLICT DO UPDATE command cannot
     affect row a second time ») et la phase de creation echoue en entier.
     Constate le 04/09/2026 sur Le Havre : 38 projets localises perdus a la
     derniere etape, apres dix minutes de collecte. */
  const dossiersUniques = [...new Map(
    dossierRows.map((d) => [`${d.project_name}\u0000${d.pdf_url}`, d])
  ).values()];
  if (dossiersUniques.length) {
    await insertRows('consultation_dossiers', dossiersUniques, { onConflict: 'project_name,pdf_url' });
    createItem(`${dossiersUniques.length} document(s) officiel(s) rattaché(s) aux fiches`);
  }
  step('publish', 'done', 'Fiches publiées', `${rows.length} projets sur la carte de ${commune.nom}`);

  /* Le branding en DERNIER : l'espace ne devient public qu'avec ses fiches
     (plus jamais d'espace fantôme si l'invocation meurt en route).

     Le logo est tenté sur TOUS les candidats retenus, pas seulement le
     meilleur. Une seule tentative, sans repli et sans trace, faisait perdre le
     logo sur un simple délai dépassé ou un refus passager du serveur de la
     mairie, alors que trois autres adresses attendaient. Relevé en base : 7
     espaces sur 27 sans logo, dont deux communes dont le logo se télécharge
     parfaitement quand on rejoue la séquence. */
  const logoUrl = creation.logoUrl;

  await insertRows('city_branding', [{
    ville,
    brand_name: commune.nom,
    // Code INSEE : c'est lui qui range l'espace dans son département et sa
    // région sur l'index /ville/
    insee: commune.code || null,
    logo_url: logoUrl || 'https://openprojets.com/home/img/logos/classic_color.png',
    /* La carte s'ouvre sur la MAIRIE, pas sur le centre géométrique du
       territoire. Sur une commune de montagne, les deux sont loin l'un de
       l'autre : à Mazamet, le centre du territoire tombe à trois kilomètres
       au sud, dans la Montagne Noire, et la ville n'apparaissait qu'en haut
       de l'écran. La mairie est presque toujours au cœur du bourg, et c'est
       déjà elle qui ancre le radar de l'écran de génération. Le centre
       géométrique reste le repli quand l'annuaire ne la situe pas. */
    center_lat: mairie.position?.lat ?? commune.lat,
    center_lng: mairie.position?.lng ?? commune.lng,
    zoom,
    primary_color: mairie.themeColor || '#14AE5C',
    enabled_toggles: ['filters', 'basemap', 'theme', 'search', 'info'],
    travaux: false,
  }]);
  createItem(mairie.themeColor
    ? `Espace créé aux couleurs de ${commune.nom} (${mairie.themeColor})`
    : `Espace ${commune.nom} créé`);
  await insertRows('city_modules', [{
    ville, module_key: 'carte', label: 'Carte', icon_class: 'fas fa-map', sort_order: 0, enabled: true, config: {},
  }], { onConflict: 'ville,module_key' });

  // Catégories complètes : icône Font Awesome + couleur, comme une vraie ville
  const usedSlugs = [...new Set(rows.map((r) => r.category_slug))];
  await insertRows('category_icons', usedSlugs.map((slug, i) => ({
    ville,
    category: CATEGORIES[slug] || slug,
    icon_class: CATEGORY_META[slug]?.icon || 'fa-solid fa-map-pin',
    display_order: i + 1,
    layers_to_display: [],
    category_styles: { color: CATEGORY_META[slug]?.color || '#6366F1' },
  })));
  createItem(`${usedSlugs.length} catégorie(s) créée(s), avec icônes et couleurs`);

  /* Réseau de transport LOURD (métro, tram, funiculaire) : couche de données
     NATIVE de l'espace, construite depuis OpenStreetMap, couleur officielle
     portée par chaque tracé, affichée par défaut. Une seule ligne suffit :
     le tram d'une ville moyenne est précisément ce qu'on veut montrer. Un
     seul tour de service et un échec silencieux : le réseau est un bonus, il
     ne retarde ni ne fait échouer la création. « Refaire le recensement » le
     reconstruit, comme le reste de l'espace. */
  if (creation.reseau) {
    await deleteWhere('layers', { ville: `eq.${ville}`, name: `eq.${NOM_COUCHE_TRANSPORTS}` });
    await insertRows('layers', [{
      ville,
      name: NOM_COUCHE_TRANSPORTS,
      url: creation.reseau.url,
      style: STYLE_COUCHE_TRANSPORTS,
      is_default: true,
      icon: null,
      icon_color: null,
    }]);
    await insertRows('category_icons', [{ ville, ...CATEGORIE_TRANSPORTS, display_order: usedSlugs.length + 1 }]);
    createItem(`Réseau de transport ajouté (${creation.reseau.lignes} lignes)`);
  }

  await updateInstance(ville, {
    status: 'ready',
    payload: null,
    projects_count: rows.length,
    duration_ms: Date.now() - t0,
  });
  // Clôture du journal. `startedAt` remonte à la PREMIERE invocation : c'est la
  // seule durée qui corresponde à ce que le visiteur a réellement attendu.
  if (runState) {
    runState.closed = true;
    await patchRun(runState.id, {
      tokens_in: stats?.tokens_in ?? 0,
      tokens_out: stats?.tokens_out ?? 0,
      ia_calls: stats?.appels_ia ?? 0,
    });
    await closeRun(runState.id, 'ready', { phase: 'create', projectsCount: rows.length, startedAt: runState.startedAt });
  }
  const totalMs = runState?.startedAt ? Date.now() - runState.startedAt : Date.now() - t0;
  console.log(`[demo-generate] espace prêt: ${ville} (${rows.length} fiches, ${coverUrls.filter(Boolean).length} illustrées, création ${Date.now() - t0}ms, total ${Math.round(totalMs / 1000)}s)`);
  step('create', 'done', 'Espace prêt', commune.nom);
  send({
    type: 'done',
    url: `/?city=${ville}`,
    ville,
    communeNom: commune.nom,
    communeInsee: instance.commune_insee,
    projectsCount: rows.length,
    /* Le seuil de la carte courte n'est defini QU'ICI : l'ecran recoit un
       booleen deja tranche, il n'a pas a connaitre le nombre qui le declenche.
       Le compte fait foi est celui des fiches reellement publiees. */
    courte: rows.length < CARTE_COURTE,
    stats,
  });
}
