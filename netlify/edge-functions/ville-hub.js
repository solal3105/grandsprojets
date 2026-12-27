/* ============================================================================
   EDGE FUNCTION - Les pages des villes : /ville/ (toutes les villes) et
   /ville/{ville} (les projets d'une ville)

   La page est celle de carte-src (ville.html, servie par _redirects). Cette
   fonction y pose ce que les robots lisent sans exécuter de JavaScript :
   • <title>, meta description, OG/Twitter, canonical, robots ;
   • JSON-LD (CollectionPage + ItemList + BreadcrumbList) ;
   • le contenu en HTML simple (#vh-ssr), que l'application remplace en
     démarrant : pour une ville, ce que sa page montre (chaque projet a son
     titre, sa catégorie et son résumé) ; pour l'index, les liens vers les villes.
   Pour l'index, elle donne aussi à l'application la liste des villes rangée
   par région (#vh-villes, JSON) : ce rangement demande toutes les fiches
   publiées, il se calcule ici une fois et se garde en cache. Les projets
   d'une ville, l'application les lit elle-même (carte-src/src/lib/donnees/),
   comme la carte.

   ⚠️  Toujours passer une FONCTION à html.replace() quand le remplacement
   contient du contenu venant de la base : une chaîne y ferait interpréter
   les séquences $ ($&, $`, $') comme motifs de remplacement JavaScript.
   ============================================================================ */

import {
  BASE_ORIGIN,
  escAttr,
  escHtml,
  summarize,
  fitTitle,
  frNumber,
  humanize,
  safeUrl,
  absUrl,
  fetchRows,
  fetchAllRows,
  notFoundPage,
} from './_lib/seo.js';
import { departementCode } from '../lib/catalogue-cartes.mjs';
import { GENERATED_SPACE_DEFINITION, isGeneratedSpace, provenance, spaceKind } from '../lib/project-seo.mjs';
import { MODULES_CARTE, PAGE_INCONNUE, titreVille } from '../lib/titres-pages.mjs';

// Plafond du contenu pré-rendu et des données structurées : au-delà, les plus
// récents (seul l'espace « france » dépasse aujourd'hui) ; l'application, elle,
// montre tout
const MAX_PROJECTS = 200;

const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1';

/** Headers du shell statique privés de leurs validateurs de cache : on sert un
    corps réécrit (≠ du shell), donc son ETag/Last-Modified ne doivent pas fuiter
    - sinon une revalidation renverrait 304 + corps vide → page blanche cachée.
    Le type est reposé dans toutes les réponses : sans lui, le navigateur
    affichait le code de la page d'une ville sans projet au lieu de la page. */
function safeShellHeaders(response) {
  const h = Object.fromEntries(response.headers.entries());
  delete h.etag;
  delete h['last-modified'];
  delete h.age;
  // On repose systématiquement ces headers : les retirer évite qu'une clé
  // minuscule du shell coexiste avec la clé capitalisée qu'on ajoute
  // (Headers fusionnerait les deux valeurs en une liste)
  delete h['cache-control'];
  delete h['content-type'];
  return { ...h, 'Content-Type': 'text/html; charset=utf-8' };
}

// < encodé : un nom contenant </script> ne peut pas fermer le bloc (XSS stocké)
const ldJson = obj => JSON.stringify(obj).replace(/</g, '\\u003c');

const projetsMot = n => `${frNumber(n)} ${n > 1 ? 'projets' : 'projet'}`;

/* ─── Supabase REST ─── */

// Lectures strictes : une ville n'est inconnue (404) que si la base a répondu
function fetchProjects(ville) {
  return fetchRows('contribution_uploads', {
    select: 'project_name,meta,description,cover_url,category,category_slug,slug,ville',
    ville: `eq.${ville}`,
    approved: 'eq.true',
    order: 'created_at.desc',
    limit: String(MAX_PROJECTS + 1), // +1 pour détecter la troncature
  }, { strict: true });
}

function fetchCityBranding(ville) {
  return fetchRows('city_branding', {
    select: 'brand_name,logo_url,indexable',
    ville: `eq.${ville}`,
    limit: '1',
  }, { strict: true }).then(rows => rows[0] || null);
}

/** Les modules de la ville qui ont une page publique, sous le nom que l'espace leur donne. */
async function fetchModules(ville) {
  const rows = await fetchRows('city_modules', {
    select: 'module_key,label',
    ville: `eq.${ville}`,
    enabled: 'eq.true',
    order: 'sort_order',
  });
  return rows.filter(m => m.label && m.module_key !== 'carte' && MODULES_CARTE.includes(m.module_key));
}

/** Le logo de la collectivité, s'il est vraiment le sien : la création d'un
    espace pose le logo Open Projets quand la commune n'en publie pas, et le
    répéter dans toute la liste n'apprendrait rien. Le logo clair : la page le
    pose sur une pastille blanche, lisible dans les deux thèmes. */
function cityLogo(branding) {
  const url = safeUrl(branding?.logo_url) || safeUrl(branding?.dark_logo_url);
  return !url || /classic_color\.png$/i.test(url) ? '' : url;
}

/** Les villes qui ont au moins une fiche publiée, avec leur nombre de projets. */
async function fetchVillesIndex() {
  const [rows, brandings, departements] = await Promise.all([
    fetchAllRows('contribution_uploads', {
      select: 'ville',
      approved: 'eq.true',
      ville: 'not.is.null',
      slug: 'not.is.null',
      category_slug: 'not.is.null',
      order: 'id.asc',
    }),
    fetchAllRows('city_branding', {
      select: 'ville,brand_name,primary_color,indexable,insee,center_lat,center_lng,logo_url,dark_logo_url',
      order: 'ville.asc',
    }),
    // Table de référence : si elle manque, la page retombe sur une liste unique
    fetchAllRows('fr_departements', { select: 'code,nom,region_code,region_nom', order: 'code.asc' })
      .catch(() => []),
  ]);
  const brandBy = new Map(brandings.map(b => [String(b?.ville || '').toLowerCase(), b]));
  const depBy = new Map(departements.map(d => [String(d?.code || '').toUpperCase(), d]));
  const counts = new Map();
  for (const r of rows) {
    const ville = String(r?.ville || '').toLowerCase();
    if (!/^[a-z0-9-]{1,60}$/.test(ville)) continue;
    // Un espace retiré des moteurs n'est pas relié depuis l'index
    if (brandBy.get(ville)?.indexable === false) continue;
    counts.set(ville, (counts.get(ville) || 0) + 1);
  }
  return [...counts].map(([slug, count]) => {
    const b = brandBy.get(slug);
    const dep = depBy.get(departementCode(b?.insee)) || null;
    const lat = Number(b?.center_lat);
    const lng = Number(b?.center_lng);
    return {
      slug,
      count,
      label: String(b?.brand_name || '').trim() || humanize(slug),
      logo: cityLogo(b),
      departement: dep ? String(dep.nom || '') : '',
      regionCode: dep ? String(dep.region_code || '') : '',
      regionNom: dep ? String(dep.region_nom || '') : '',
      lat: Number.isFinite(lat) && lat !== 0 ? lat : null,
      lng: Number.isFinite(lng) && lng !== 0 ? lng : null,
    };
  }).sort((a, b) => a.label.localeCompare(b.label, 'fr'));
}

/** Les villes rangées par région, la plus fournie d'abord. */
function groupByRegion(villes) {
  const groups = new Map();
  for (const v of villes) {
    const code = v.regionCode || 'zz';
    if (!groups.has(code)) groups.set(code, { code, nom: v.regionNom || 'Autres villes', villes: [] });
    groups.get(code).villes.push(v);
  }
  return [...groups.values()].sort((a, b) => {
    // Les villes sans région connue ferment la marche
    if ((a.code === 'zz') !== (b.code === 'zz')) return a.code === 'zz' ? 1 : -1;
    return b.villes.length - a.villes.length || a.nom.localeCompare(b.nom, 'fr');
  });
}

/* ─── Les balises de la page ─── */

/** Pose titre, description, partage, canonical, robots et JSON-LD dans la page. */
function poserBalises(html, { title, description, canonical, image, robots, jsonLd }) {
  const remplacer = (motif, valeur) => {
    html = html.replace(motif, (_, debut) => `${debut}${escAttr(valeur)}"`);
  };
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escHtml(title)}</title>`);
  remplacer(/(<meta\s+name="robots"\s+content=")[^"]*"/, robots);
  remplacer(/(<meta\s+name="description"\s+content=")[^"]*"/, description);
  remplacer(/(<link\s+rel="canonical"\s+href=")[^"]*"/, canonical);
  remplacer(/(<link\s+rel="alternate"\s+hreflang="fr"\s+href=")[^"]*"/, canonical);
  remplacer(/(<meta\s+property="og:title"\s+content=")[^"]*"/, title);
  remplacer(/(<meta\s+property="og:description"\s+content=")[^"]*"/, description);
  remplacer(/(<meta\s+property="og:url"\s+content=")[^"]*"/, canonical);
  remplacer(/(<meta\s+name="twitter:title"\s+content=")[^"]*"/, title);
  remplacer(/(<meta\s+name="twitter:description"\s+content=")[^"]*"/, description);
  if (image) {
    remplacer(/(<meta\s+property="og:image"\s+content=")[^"]*"/, image);
    remplacer(/(<meta\s+name="twitter:image"\s+content=")[^"]*"/, image);
  }
  html = html.replace(/<script\s+type="application\/ld\+json"\s+id="vh-jsonld">[^<]*<\/script>/, () =>
    jsonLd.map((obj, i) => `<script type="application/ld+json"${i ? '' : ' id="vh-jsonld"'}>${ldJson(obj)}</script>`).join('\n    '));
  return html;
}

/** Le contenu pour les robots, juste après <body> (l'application le retire). */
const poserContenu = (html, contenu) => html.replace(/<body([^>]*)>/, (_, attrs) => `<body${attrs}>\n<div id="vh-ssr">${contenu}\n</div>`);

const filAriane = (nom, canonical) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Open Projets', item: BASE_ORIGIN },
    { '@type': 'ListItem', position: 2, name: 'Villes', item: `${BASE_ORIGIN}/ville/` },
    ...(nom ? [{ '@type': 'ListItem', position: 3, name: nom, item: canonical }] : []),
  ],
});

/* ─── Toutes les villes : /ville/ ───
   La seule page du site qui relie toutes les pages ville entre elles : sans
   elle, une ville n'est atteignable que par le sitemap et par ses fiches. Elle
   ne compte ni les villes ni les projets du site : elle les montre. */

const INDEX_TITRE = 'Les projets urbains, ville par ville';
const INDEX_INTRO = 'Les projets urbains, ville par ville : pour chacune, la liste de ses projets, leur avancement et leur place sur la carte.';

function contenuIndex(groups) {
  const regions = groups.map(g => `
  <section>
    <h2>${escHtml(g.nom)}</h2>
    <ul>${g.villes.map(v => `
      <li><a href="/ville/${encodeURIComponent(v.slug)}">${escHtml(v.label)}</a>${v.departement ? `, ${escHtml(v.departement)}` : ''} (${projetsMot(v.count)})${spaceKind(v.slug) ? `, ${escHtml(spaceKind(v.slug))}` : ''}</li>`).join('')}
    </ul>
  </section>`).join('');
  const essais = groups.some(g => g.villes.some(v => isGeneratedSpace(v.slug)));
  return `
  <h1>${INDEX_TITRE}</h1>
  <p>${escHtml(INDEX_INTRO)}</p>${essais ? `
  <p>${escHtml(GENERATED_SPACE_DEFINITION)}</p>` : ''}${regions}
  <p>Votre commune n'est pas dans cette liste ? <a href="/demo/">Construire la carte de ma commune</a></p>
  <p>Vous représentez une collectivité ? <a href="/">Découvrir Open Projets</a></p>`;
}

async function renderIndex(context) {
  const responsePromise = context.next();
  let villes = [];
  try {
    villes = await fetchVillesIndex();
  } catch (e) {
    console.error('[ville-hub] Index des villes : lecture Supabase échouée :', e);
  }
  const response = await responsePromise;
  let html = '';
  try { html = await response.text(); } catch { html = ''; }

  // Base injoignable ou coquille sans corps : coquille telle quelle, jamais
  // indexée ni mise en cache, le prochain passage retentera
  if (!villes.length || !html) {
    return new Response(html || response.body, {
      status: response.status === 304 ? 200 : response.status,
      headers: { ...safeShellHeaders(response), 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  const groups = groupByRegion(villes);
  const canonical = `${BASE_ORIGIN}/ville/`;
  const description = summarize(INDEX_INTRO, 160);
  html = poserBalises(html, {
    title: fitTitle(INDEX_TITRE, 'Open Projets'),
    description,
    canonical,
    robots: ROBOTS_INDEX,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: INDEX_TITRE,
      description,
      url: canonical,
      inLanguage: 'fr',
      isPartOf: { '@type': 'WebSite', name: 'Open Projets', url: BASE_ORIGIN },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: villes.length,
        itemListElement: villes.map((v, i) => ({
          '@type': 'ListItem', position: i + 1, name: v.label, url: `${BASE_ORIGIN}/ville/${encodeURIComponent(v.slug)}`,
        })),
      },
    }, filAriane('', canonical)],
  });
  html = html.replace('</head>', () => `  <script type="application/json" id="vh-villes">${ldJson(groups)}</script>\n</head>`);
  html = poserContenu(html, contenuIndex(groups));

  return new Response(html, {
    status: 200,
    headers: {
      ...safeShellHeaders(response),
      'Cache-Control': 'public, s-maxage=600, max-age=60, stale-while-revalidate=3600',
      'X-Robots-Tag': ROBOTS_INDEX,
    },
  });
}

/* ─── Les projets d'une ville : /ville/{ville} ─── */

const adresseFiche = p => `/fiche/${encodeURIComponent(p.ville)}/${encodeURIComponent(p.category_slug)}/${encodeURIComponent(p.slug)}`;

/** Un projet comme dans la liste de l'application (LigneProjet.vue) : son nom
    en titre, sa catégorie, son résumé ou à défaut sa description. */
function contenuProjet(p) {
  const resume = p.meta || p.description;
  return `
    <li>
      <h2><a href="${escAttr(adresseFiche(p))}">${escHtml(p.project_name)}</a></h2>${p.category ? `
      <p>${escHtml(p.category)}</p>` : ''}${resume ? `
      <p>${escHtml(resume)}</p>` : ''}
    </li>`;
}

function contenuVille({ villeSlug, villeLabel, projects, modules, truncated }) {
  const adresse = `/ville/${encodeURIComponent(villeSlug)}`;
  const carte = `${adresse}/carte`;
  return `
  <nav aria-label="Fil d'Ariane"><a href="/">Open Projets</a> › <a href="/ville/">Villes</a> › <span>${escHtml(villeLabel)}</span></nav>
  <h1>${escHtml(titreVille(villeLabel))}</h1>
  <p>${projetsMot(projects.length)} sur le territoire, chacun avec sa description, son avancement et sa place sur la carte.</p>${provenance(villeSlug) ? `
  <p>${escHtml(provenance(villeSlug).hub)}</p>` : ''}
  <p><a href="${escAttr(carte)}">Ouvrir la carte</a></p>${modules.map(m => `
  <p><a href="${escAttr(`${adresse}/${m.module_key}`)}">${escHtml(m.label)}</a></p>`).join('')}
  <ul>${projects.map(contenuProjet).join('')}
  </ul>${truncated ? `
  <p>Les ${MAX_PROJECTS} projets les plus récents sont listés ici, tous sont sur <a href="${escAttr(carte)}">la carte</a>.</p>` : ''}
  <p>Vous représentez une collectivité ? <a href="/">Découvrir Open Projets</a></p>`;
}

export default async (request, context) => {
  const url = new URL(request.url);
  // /ville sans barre finale : la liste est à /ville/ (le dossier statique
  // d'avant le faisait de lui-même)
  if (url.pathname === '/ville') return Response.redirect(new URL(`/ville/${url.search}`, url), 301);

  // Format strict : /ville/{ville} - tout segment supplémentaire est refusé
  // (sinon /ville/x/n-importe-quoi servirait un duplicata indexable)
  const parts = url.pathname.replace(/^\/+|\/+$/g, '').split('/');
  let villeSlug = '';
  try {
    villeSlug = decodeURIComponent(parts[1] || '').toLowerCase();
  } catch {
    // percent-encoding invalide (/ville/%zz) → coquille, jamais de 500
    return await context.next();
  }

  if (parts.length === 1 && !villeSlug) return await renderIndex(context);

  // Slug invalide ou segments en trop → coquille statique (noindex par défaut)
  if (!villeSlug || parts.length > 2 || !/^[a-z0-9-]{1,60}$/.test(villeSlug)) {
    return await context.next();
  }

  // La page statique ne dépend d'aucune donnée : son aller-retour recouvre les lectures
  const responsePromise = context.next();

  let projects = [];
  let branding = null;
  let modules = [];
  let answered = false;
  try {
    [projects, branding, modules] = await Promise.all([
      fetchProjects(villeSlug),
      fetchCityBranding(villeSlug),
      // Sans eux, la page garde ses projets et sa carte
      fetchModules(villeSlug).catch(() => []),
    ]);
    answered = true;
  } catch (e) {
    console.error('[ville-hub] Fetch Supabase échoué:', e);
  }

  // La fenêtre de lecture (MAX+1) déborde dès qu'il y a plus de MAX projets
  // réels : on mesure la troncature AVANT le filtre pour ne rien masquer
  const truncated = projects.length > MAX_PROJECTS;
  projects = projects
    .filter(p => p.project_name && p.category_slug && p.slug)
    .slice(0, MAX_PROJECTS);

  const response = await responsePromise;
  // Ville inconnue (la base n'en a ni la marque ni un projet) : 404, et
  // l'application dit que la carte n'existe pas
  if (answered && !branding && projects.length === 0) return notFoundPage(response, PAGE_INCONNUE.ville);
  // Ville sans projet, ou base muette → page servie en 200 mais jamais
  // indexée (l'application dit si la ville existe). Sans validateurs de
  // cache : une revalidation 304 renverrait un corps vide.
  if (projects.length === 0) {
    return new Response(response.body, {
      status: 200,
      headers: { ...safeShellHeaders(response), 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  let html = await response.text();
  if (!html) {
    return new Response(response.body, {
      status: response.status === 304 ? 200 : response.status,
      headers: { ...safeShellHeaders(response), 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  const villeLabel = branding?.brand_name || humanize(villeSlug);
  const canonical = `${BASE_ORIGIN}/ville/${encodeURIComponent(villeSlug)}`;
  // Une phrase entière, jamais une énumération des catégories brutes de la
  // base : leur libellé est saisi par la collectivité. Le nom ouvre la phrase,
  // pour ne jamais accorder d'article devant un nom venu de la base
  const description = summarize(
    `${villeLabel} : ${frNumber(projects.length)} ${projects.length > 1 ? 'projets recensés' : 'projet recensé'} sur le territoire, pour chacun sa description, son avancement et sa place sur la carte.`,
    160
  );
  // Un espace retiré des moteurs (city_branding.indexable = false) reste
  // servi par lien, mais sa page dit aux robots de ne pas l'indexer
  const robots = branding?.indexable === false ? 'noindex, follow' : ROBOTS_INDEX;
  html = poserBalises(html, {
    title: fitTitle(titreVille(villeLabel), 'Open Projets'),
    description,
    canonical,
    image: absUrl(projects.find(p => p.cover_url)?.cover_url) || absUrl(branding?.logo_url) || `${BASE_ORIGIN}/img/cover/meta.png`,
    robots,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: titreVille(villeLabel),
      description,
      url: canonical,
      inLanguage: 'fr',
      isPartOf: { '@type': 'WebSite', name: 'Open Projets', url: BASE_ORIGIN },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: projects.length,
        itemListElement: projects.map((p, i) => ({
          '@type': 'ListItem', position: i + 1, name: p.project_name, url: `${BASE_ORIGIN}${adresseFiche(p)}`,
        })),
      },
    }, filAriane(villeLabel, canonical)],
  });
  html = poserContenu(html, contenuVille({ villeSlug, villeLabel, projects, modules, truncated }));

  return new Response(html, {
    status: 200,
    headers: {
      ...safeShellHeaders(response),
      'Cache-Control': 'public, s-maxage=300, max-age=60, stale-while-revalidate=600',
      'X-Robots-Tag': robots,
    },
  });
};

export const config = {
  path: ['/ville', '/ville/*'],
  // Honore le Cache-Control retourné (sinon la réponse edge n'est pas cachée
  // par le CDN et chaque passage refait les lectures)
  cache: 'manual',
};
