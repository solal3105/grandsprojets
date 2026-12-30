/* ============================================================================
   EDGE FUNCTION - Pré-rendu SEO des fiches projet
   
   Intercepte les requêtes GET sur /fiche/{ville}/{categorySlug}/{projSlug}
   et injecte côté serveur :
   • <title>, meta description, OG, Twitter Cards
   • JSON-LD structuré (Article + BreadcrumbList)
   • La fiche elle-même, lisible dès l'arrivée du HTML, par les visiteurs
     comme par les robots
   • Canonical URL
   
   L'application (carte-src, page PageFiche.vue) prend ensuite la place de
   cette fiche, dans la même mise en page (lib/fiche-mise-en-page.mjs), et y
   ajoute la carte du tracé, les documents et les voisins.
   ============================================================================ */

// Helpers partagés avec ville-hub.js (échappement, troncature, markdown, URLs,
// accès PostgREST). Voir netlify/edge-functions/_lib/seo.js.
import {
  BASE_ORIGIN,
  escAttr,
  escHtml,
  summarize,
  humanize as humanizeCategory,
  stripMarkdown,
  safeUrl,
  safeHexColor,
  isValidCityCode,
  fetchRows,
  notFoundPage,
} from './_lib/seo.js';
import { mdToHtml, sansEnTete } from '../lib/article.mjs';
import { isPublishedByOpenProjets, projectLinkLabel, projectModifiedAt, provenance } from '../lib/project-seo.mjs';
import { FICHE, ICONE_CATEGORIE } from '../lib/fiche-mise-en-page.mjs';
// L'icône et la couleur d'une catégorie, lues comme les lit l'application
import { couleurCategorie, iconeCategorie } from '../../admin-src/src/lib/categories.js';
// Le titre de la fiche, repris par l'application quand on navigue
import { PAGE_INCONNUE, titreFiche } from '../lib/titres-pages.mjs';

/* ─── Supabase REST helpers (fetchRows partagé avec ville-hub) ─── */

// Lectures strictes : une fiche n'est inconnue (404) que si la base a répondu
function fetchProjectBySlug(villeSlug, categorySlug, projSlug) {
  return fetchRows('contribution_uploads', {
    select: 'project_name,search_title,meta,description,cover_url,official_url,geojson_url,markdown_url,category,category_slug,slug,ville,created_at,content_updated_at',
    category_slug: `eq.${categorySlug}`,
    slug: `eq.${projSlug}`,
    ville: `eq.${villeSlug}`,
    approved: 'eq.true',
    limit: '1',
  }, { strict: true }).then(rows => rows[0] || null);
}

/** L'adresse publique d'une fiche, depuis la racine du site. */
function adresseFiche(p) {
  return `/fiche/${encodeURIComponent(p.ville)}/${encodeURIComponent(p.category_slug)}/${encodeURIComponent(p.slug)}`;
}

/**
 * La page où mène une adresse qui n'est plus celle d'une fiche en ligne, ou null :
 * l'adresse du moment du projet qui la portait (renommé ou rangé ailleurs, table
 * fiche_anciennes_adresses, écrite par la base), sinon la page qui remplace une
 * fiche retirée ou fusionnée à la main (table fiche_redirections).
 */
async function fetchRedirection(villeSlug, categorySlug, projSlug) {
  const adresse = {
    ville: `eq.${villeSlug}`,
    category_slug: `eq.${categorySlug}`,
    slug: `eq.${projSlug}`,
    limit: '1',
  };
  const [anciennes, retirees] = await Promise.all([
    fetchRows('fiche_anciennes_adresses', {
      select: 'projet:contribution_uploads!inner(ville,category_slug,slug)',
      'projet.approved': 'eq.true',
      ...adresse,
    }, { strict: true }),
    fetchRows('fiche_redirections', { select: 'cible', ...adresse }, { strict: true }),
  ]);
  return anciennes[0] ? adresseFiche(anciennes[0].projet) : retirees[0]?.cible || null;
}

/** Label d'une catégorie : la table category_icons n'a pas de colonne label,
    le nom EST le label (« renovation urbaine », « mobilités et voirie »). On le
    sert tel quel avec une majuscule initiale, comme le hub de la ville - la
    capitalisation de chaque mot (« Mobilités Et Voirie ») n'est pas française. */
function categoryLabel(category, categorySlug) {
  const raw = String(category || '').trim() || humanizeCategory(categorySlug);
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : '';
}

/** Échappe les jokers PostgREST d'un motif ilike (% _ \). */
function escapeLike(value) {
  return String(value).replace(/[\\%_]/g, c => `\\${c}`);
}

/**
 * Page de référence d'un projet saisi plusieurs fois (même ville, même nom,
 * même catégorie) : la plus ancienne. Le hub national « france » compte des
 * centaines de doublons avec un suffixe numérique de slug ; les autres pages
 * du groupe pointent vers celle-ci en canonical, et le sitemap ne liste
 * qu'elle (même règle dans netlify/functions/lib/projects-index.mjs).
 */
function fetchReferenceSibling(project) {
  return fetchRows('contribution_uploads', {
    select: 'slug,category_slug,ville',
    ville: `eq.${project.ville}`,
    category_slug: `eq.${project.category_slug}`,
    project_name: `ilike.${escapeLike(String(project.project_name || '').trim())}`,
    approved: 'eq.true',
    order: 'created_at.asc,id.asc',
    limit: '1',
  }).then(rows => rows[0] || null);
}

/**
 * Ancien format d'adresse, encore présent dans l'index de Google et dans des
 * liens partagés : /fiche/?cat={catégorie}&project={nom}&city={ville}.
 * Le client ne le comprend plus (il ne lit que le chemin) : ces visiteurs
 * tombaient sur « Projet introuvable ». Retourne le chemin canonique du projet
 * ou null. Avec plusieurs candidats : la ville demandée d'abord, puis la
 * catégorie demandée, puis le plus ancien (la page de référence).
 */
async function resolveLegacyUrl(searchParams) {
  const name = String(searchParams.get('project') || '').trim();
  if (!name || name.length > 200) return null;
  const city = String(searchParams.get('city') || '').trim().toLowerCase();
  const cat = String(searchParams.get('cat') || '').trim().toLowerCase();
  const catSlug = cat.replace(/\s+/g, '-');

  let rows = [];
  try {
    rows = await fetchRows('contribution_uploads', {
      select: 'ville,category,category_slug,slug,created_at',
      project_name: `ilike.${escapeLike(name)}`,
      approved: 'eq.true',
      order: 'created_at.asc,id.asc',
      limit: '20',
    });
  } catch (e) {
    console.error('[fiche-ssr] Résolution ancienne URL échouée :', e);
    return null;
  }

  const candidates = rows.filter(r => r.ville && r.category_slug && r.slug && isValidCityCode(r.ville));
  if (!candidates.length) return null;
  const score = r => (city && String(r.ville).toLowerCase() === city ? 2 : 0)
    + (cat && (String(r.category_slug).toLowerCase() === catSlug || String(r.category || '').toLowerCase() === cat) ? 1 : 0);
  candidates.sort((a, b) => score(b) - score(a)); // tri stable : l'ordre chronologique départage
  return adresseFiche(candidates[0]);
}

/** Projets de la même catégorie DANS LE MÊME ESPACE (même règle que le
    client) : la fiche d'une collectivité ne renvoie pas vers les projets
    d'une autre, et le maillage reste à l'intérieur de son hub. */
function fetchRelatedProjects(category, excludeName, ville) {
  return fetchRows('contribution_uploads', {
    select: 'project_name,description,cover_url,slug,category_slug,ville',
    category: `eq.${category}`,
    ...(ville ? { ville: `eq.${ville}` } : {}),
    approved: 'eq.true',
    project_name: `neq.${excludeName}`,
    limit: '6',
    order: 'created_at.desc',
  });
}

function fetchCityBranding(ville) {
  if (!ville) return Promise.resolve(null);
  return fetchRows('city_branding', {
    select: 'brand_name,primary_color,logo_url,dark_logo_url,indexable',
    ville: `eq.${ville.toLowerCase()}`,
    limit: '1',
  }).then(rows => rows[0] || null);
}

/** L'icône et la couleur que l'espace a données à la catégorie, ou null. */
function fetchCategorie(ville, category) {
  return fetchRows('category_icons', {
    select: 'icon_class,category_styles',
    ville: `eq.${ville}`,
    category: `eq.${category}`,
    limit: '1',
  }).then(rows => rows[0] || null);
}

/** Télécharge l'article markdown du projet (URL publique Supabase Storage) */
async function fetchMarkdownArticle(markdownUrl) {
  const u = String(markdownUrl || '').trim();
  if (!/^https:\/\//i.test(u)) return '';
  try {
    const resp = await fetch(u, { signal: AbortSignal.timeout(4000) });
    if (!resp.ok) return '';
    const md = await resp.text();
    // Garde-fou taille : au-delà, on retombe sur la description seule
    return md.length > 200000 ? '' : md;
  } catch {
    return '';
  }
}

/** La description d'un projet qui n'en a pas : le nom de la structure ouvre
 * la phrase, pour ne jamais accorder d'article devant un nom venu de la base. */
const descriptionParDefaut = (name, catLabel, structureName) => (structureName
  ? `${structureName} : ${name}, un projet ${catLabel}.`
  : `${name}, un projet ${catLabel}.`);

/* ─── JSON-LD builders ─── */

function buildArticleJsonLd(project, category, catLabel, canonical, cityBrand, structureName, articlePlain) {
  const name = project.project_name;
  const desc = summarize(stripMarkdown(project.description || '') || articlePlain || descriptionParDefaut(name, catLabel, structureName), 300);
  const cover = project.cover_url || `${BASE_ORIGIN}/img/cover/meta.png`;
  const created = projectModifiedAt({ created_at: project.created_at });
  const modified = projectModifiedAt(project);

  // Une carte d'essai ou l'espace de démonstration : la collectivité n'a rien publié
  const parOpenProjets = isPublishedByOpenProjets(project.ville);
  const publisherName = parOpenProjets ? 'Open Projets' : structureName || 'Open Projets';
  const publisherLogo = (!parOpenProjets && cityBrand?.logo_url) || `${BASE_ORIGIN}/img/logos/classic_color.png`;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: name,
    description: desc,
    url: canonical,
    image: cover,
    inLanguage: 'fr',
    articleSection: catLabel,
    publisher: {
      '@type': 'Organization',
      name: publisherName,
      url: BASE_ORIGIN,
      logo: {
        '@type': 'ImageObject',
        url: publisherLogo,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical,
    },
  };

  if (created) ld.datePublished = created;
  if (modified) ld.dateModified = modified;

  if (structureName) {
    ld.about = {
      '@type': 'Organization',
      name: structureName,
    };
  }

  return ld;
}

function buildBreadcrumbJsonLd(project, category, catLabel, canonical, structureName, ville) {
  // Le parent d'une fiche est le hub de sa ville (et non la carte brute) :
  // niveau ville → /ville/{ville}, niveau catégorie → hub filtré (#c=slug).
  const hubUrl = ville ? `${BASE_ORIGIN}/ville/${encodeURIComponent(ville)}` : BASE_ORIGIN;
  const catUrl = (ville && project.category_slug)
    ? `${hubUrl}#c=${encodeURIComponent(project.category_slug)}`
    : hubUrl;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: structureName || catLabel,
        item: hubUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: catLabel,
        item: catUrl,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: project.project_name,
        item: canonical,
      },
    ],
  };
}

/* ─── HTML injection ─── */

/* Le logo de l'espace, celui du thème sombre à côté du clair quand il en a un :
   celui qui ne s'affiche pas ne se charge pas (loading="lazy"). */
function buildLogo(cityBrand, structureName) {
  const clair = safeUrl(cityBrand?.logo_url);
  if (!clair) return `<span class="${FICHE.nomEspace}">${escHtml(structureName)}</span>`;
  const sombre = safeUrl(cityBrand.dark_logo_url) || clair;
  const img = (src, classe) => `<img src="${escAttr(src)}" alt="${escAttr(structureName)}" class="${FICHE.logo}${classe}" loading="lazy">`;
  return sombre === clair ? img(clair, '') : img(clair, ' dark:hidden') + img(sombre, ' hidden dark:block');
}

/* La fiche servie : celle que le visiteur lit avant que l'application ne prenne
   sa place, et celle que lisent les robots. Sa tête, sa grande image et son
   article ont la mise en page de PageFiche.vue ; ce que l'application ne montre
   pas (fil d'Ariane, liens de maillage) vient dessous. */
function buildSsrContentBlock({ project, catLabel, categorie, related, cityBrand, structureName, articleHtml }) {
  const name = escHtml(project.project_name);
  const catLabelSafe = escHtml(catLabel);
  const ville = project.ville || '';

  // Fil d'Ariane vers le hub de la ville (le vrai parent de la fiche)
  const hubHref = ville ? `/ville/${encodeURIComponent(ville)}` : '/';
  const catHref = (ville && project.category_slug)
    ? `${hubHref}#c=${encodeURIComponent(project.category_slug)}`
    : hubHref;
  const rootLabel = escHtml(structureName) || catLabelSafe;
  const origine = provenance(ville)?.fiche;
  const cover = safeUrl(project.cover_url);
  const officialUrl = safeUrl(project.official_url);
  const icone = categorie
    ? `<i class="${escAttr(iconeCategorie(categorie, ICONE_CATEGORIE))} ${FICHE.iconeCategorie}" style="color: ${escAttr(couleurCategorie(categorie, 'currentColor'))}" aria-hidden="true"></i>`
    : '';

  // Description en repli si pas d'article OU si l'article n'a aucune prose
  // (ex : markdown réduit à une directive image) - ne jamais servir un bloc sans texte
  const articleText = articleHtml ? articleHtml.replace(/<[^>]*>/g, ' ').trim() : '';
  const desc = articleText ? '' : escHtml(stripMarkdown(project.description || ''));

  return `
<div id="fv2-ssr-content" class="${FICHE.page}">
  <header class="${FICHE.barre}">
    <div class="${FICHE.barreLigne}">
      <a href="${escAttr(ville ? `${hubHref}/carte` : '/ville/')}" class="-ml-2 inline-flex h-8 shrink-0 items-center gap-1 rounded-4xl border border-transparent pr-3 pl-2 text-sm font-medium whitespace-nowrap print:hidden">
        <svg viewBox="0 0 24 24" fill="none" class="size-4" aria-hidden="true"><path d="M15 6C15 6 9 10.4189 9 12C9 13.5812 15 18 15 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span class="hidden sm:inline">Retour à la carte</span><span class="sm:hidden">Carte</span>
      </a>
      <div class="${FICHE.marque}">${buildLogo(cityBrand, structureName)}</div>
      <!-- La place des deux gestes de l'application : le thème et le partage -->
      <span class="size-8 print:hidden"></span><span class="size-8 print:hidden"></span>
    </div>
  </header>
  <main>
    <article itemscope itemtype="https://schema.org/Article">
      <section class="${FICHE.tete}">
        <div class="${FICHE.categorie}">${icone} ${catLabelSafe}</div>
        <h1 itemprop="headline" class="${FICHE.titre}">${name}</h1>
        ${project.meta ? `<p class="${FICHE.resume}">${escHtml(project.meta)}</p>` : ''}
        ${origine ? `<p class="${FICHE.origine}">${escHtml(origine)}</p>` : ''}
      </section>
      ${cover ? `<div class="${FICHE.couverture}"><div class="${FICHE.cadre}"><div class="${FICHE.glisse}"><img itemprop="image" src="${escAttr(cover)}" alt="${name}" fetchpriority="high" class="${FICHE.image}"></div></div></div>` : ''}
      <div class="${FICHE.corps}">
        <div class="${FICHE.article}">
          ${articleHtml ? `<section class="fv2-ssr__article ${FICHE.texte}" itemprop="articleBody">
${articleHtml}
          </section>` : ''}
          ${desc ? `<p class="${FICHE.texte} whitespace-pre-line" itemprop="description">${desc}</p>` : ''}
        </div>
        <aside class="${FICHE.reperes} text-sm">
          ${officialUrl ? `<p><a href="${escAttr(officialUrl)}" class="font-medium underline underline-offset-4" rel="noopener noreferrer">${escHtml(projectLinkLabel(officialUrl))}</a></p>` : ''}
          <nav aria-label="Fil d'Ariane" class="fv2-ssr__breadcrumb text-muted-foreground">
            <a href="${escAttr(hubHref)}">${rootLabel}</a> ›
            <a href="${escAttr(catHref)}">${catLabelSafe}</a> ›
            <span>${name}</span>
          </nav>
        </aside>
      </div>
    </article>
    ${buildRelatedSection(related, ville, catLabelSafe)}
    <footer class="border-t">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:px-6">
        ${ville ? `<nav class="fv2-ssr__hub" aria-label="Navigation ville"><a href="${escAttr(hubHref)}">${rootLabel} : tous les projets</a></nav>` : ''}
        <span>Fiche publiée avec <a href="/">Open Projets</a>, la carte interactive des projets pour les collectivités.</span>
      </div>
    </footer>
  </main>
</div>`;
}

/** Projets de la même catégorie - maillage interne (très important pour le SEO) */
function buildRelatedSection(related, ville, catLabelSafe) {
  if (!related?.length) return '';
  const items = related.map((r) => {
    const rVille = r.ville || ville;
    const rHref = (r.slug && r.category_slug && rVille)
      ? adresseFiche({ ...r, ville: rVille })
      : '/';
    const rDesc = r.description ? escHtml(summarize(r.description, 120)) : '';
    return `<li><a href="${escAttr(rHref)}" class="font-medium underline-offset-4 hover:underline">${escHtml(r.project_name)}</a>${rDesc ? ` - ${rDesc}` : ''}</li>`;
  });
  return `<section class="border-t bg-foreground/[0.02]">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 class="font-heading text-2xl font-semibold tracking-tight">Projets similaires en ${catLabelSafe}</h2>
        <ul class="mt-8 max-w-3xl space-y-3 text-sm text-foreground/85">
          ${items.join('\n          ')}
        </ul>
      </div>
    </section>`;
}

function injectIntoHtml(html, { project, category, catLabel, categorie, canonical, related, cityBrand, articleHtml, articlePlain }) {
  const name = project.project_name;
  const structureName = cityBrand?.brand_name
    || (project.ville ? humanizeCategory(project.ville) : '');

  // Description : celle du projet, sinon un extrait de l'article, sinon le générique
  const metaDesc = summarize(stripMarkdown(project.description || '') || articlePlain || descriptionParDefaut(name, catLabel, structureName), 160);
  // Image de partage = cover du projet si elle existe, sinon fallback générique
  const cover = project.cover_url || `${BASE_ORIGIN}/img/cover/meta.png`;
  const pageTitle = titreFiche(name, structureName, project.search_title);

  // ⚠️  Toujours passer une FONCTION à html.replace() quand le remplacement
  // contient du contenu projet/article : une chaîne y ferait interpréter
  // les séquences $ ($&, $`, $') comme motifs de remplacement JavaScript.

  // 1. <title>
  html = html.replace(
    /<title>[^<]*<\/title>/,
    () => `<title>${escHtml(pageTitle)}</title>`
  );

  // 2. Meta description
  html = html.replace(
    /(<meta\s+name="description"\s+content=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(metaDesc)}"`
  );

  // 3. Open Graph - site_name dynamique (nom de la structure)
  const ogSiteName = isPublishedByOpenProjets(project.ville) ? 'Open Projets' : structureName || 'Open Projets';
  html = html.replace(
    /(<meta\s+property="og:site_name"\s+content=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(ogSiteName)}"`
  );

  html = html.replace(
    /(<meta\s+property="og:title"\s+content=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(pageTitle)}"`
  );
  html = html.replace(
    /(<meta\s+property="og:description"\s+content=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(metaDesc)}"`
  );
  html = html.replace(
    /(<meta\s+property="og:image"\s+content=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(cover)}"`
  );
  html = html.replace(
    /(<meta\s+property="og:url"\s+content=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(canonical)}"`
  );

  // 4. Twitter Cards
  html = html.replace(
    /(<meta\s+name="twitter:title"\s+content=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(pageTitle)}"`
  );
  html = html.replace(
    /(<meta\s+name="twitter:description"\s+content=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(metaDesc)}"`
  );
  html = html.replace(
    /(<meta\s+name="twitter:image"\s+content=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(cover)}"`
  );

  // 5. Canonical URL
  html = html.replace(
    /(<link\s+rel="canonical"\s+href=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(canonical)}"`
  );
  html = html.replace(
    /(<link\s+rel="alternate"\s+hreflang="fr"\s+href=")[^"]*"/,
    (_, p1) => `${p1}${escAttr(canonical)}"`
  );

  // 6. JSON-LD - remplacer le bloc statique
  const articleLd = buildArticleJsonLd(project, category, catLabel, canonical, cityBrand, structureName, articlePlain);
  const breadcrumbLd = buildBreadcrumbJsonLd(project, category, catLabel, canonical, structureName, project.ville);
  // < encodé en < : un contenu contenant </script> ne peut pas fermer
  // le bloc JSON-LD et injecter du HTML (XSS stocké)
  const ldJson = obj => JSON.stringify(obj).replace(/</g, '\\u003c');
  const jsonLdBlock = `<script type="application/ld+json" id="fiche-jsonld">${ldJson(articleLd)}</script>
  <script type="application/ld+json">${ldJson(breadcrumbLd)}</script>`;

  html = html.replace(
    /<script\s+type="application\/ld\+json"\s+id="fiche-jsonld">[^<]*<\/script>/,
    () => jsonLdBlock
  );

  // 7. Couleur de marque de la ville (même traitement que ville-hub).
  // Sans ça, la barre du navigateur garde la teinte neutre du fichier statique
  // le temps que l'application lise l'espace.
  const brandColor = safeHexColor(cityBrand?.primary_color);
  if (brandColor) {
    html = html.replace(/(<meta\s+name="theme-color"\s+content=")[^"]*"/, (_, p1) => `${p1}${brandColor}"`);
  }

  // 8. La fiche servie - injecter juste après <body>
  const ssrBlock = buildSsrContentBlock({ project, catLabel, categorie, related, cityBrand, structureName, articleHtml });
  html = html.replace('<body>', () => `<body>\n${ssrBlock}`);

  return html;
}

/* ═══════════════ EDGE FUNCTION HANDLER ═══════════════ */

export default async (request, context) => {
  const url = new URL(request.url);

  // Parse les segments du path : /fiche/{ville}/{categorySlug}/{projSlug}
  // decodeURIComponent nécessaire : url.pathname conserve le percent-encoding (%C3%A9 → é)
  // sans décodage, la lookup Supabase échoue pour les villes/slugs avec accents
  const parts = url.pathname.replace(/^\/+|\/+$/g, '').split('/');
  // parts[0] = 'fiche', parts[1] = ville, parts[2] = categorySlug, parts[3] = projSlug
  const villeSlug    = decodeURIComponent(parts[1] || '');
  const categorySlug = decodeURIComponent(parts[2] || '');
  const projSlug     = decodeURIComponent(parts[3] || '');

  // Sans les 3 segments attendus : soit une adresse de l'ancien format à
  // rediriger (301, définitif : les moteurs reportent l'historique de la page),
  // soit la coquille /fiche/ nue, servie en 200 mais jamais indexée - sinon
  // Google la retenait comme canonical de toutes les anciennes adresses.
  if (!villeSlug || !categorySlug || !projSlug) {
    const target = await resolveLegacyUrl(url.searchParams);
    if (target) {
      return new Response(null, {
        status: 301,
        headers: { Location: target, 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
      });
    }
    const response = await context.next();
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(response.body, { status: response.status, headers });
  }

  // Lancer le fetch de la page statique immédiatement : il ne dépend d'aucune
  // donnée Supabase - l'aller-retour origin recouvre les fetchs et le rendu
  const responsePromise = context.next();

  // Récupérer les données du projet depuis Supabase
  let project = null;
  let related = [];
  let cityBrand = null;
  // La base a répondu à chaque lecture : sans projet, la fiche n'existe pas
  let answered = false;

  try {
    project = await fetchProjectBySlug(villeSlug, categorySlug, projSlug);
    answered = true;
  } catch (e) {
    console.error('[fiche-ssr] Fetch project failed:', e);
  }

  // Projet renommé ou rangé ailleurs, fiche retirée ou fusionnée : 301 vers sa
  // page du moment, pour que les moteurs y reportent ce que l'adresse avait
  // gagné. Le navigateur la redemande à chaque fois : un projet qui reprend son
  // premier nom tournerait en rond entre deux redirections gardées. Les
  // marqueurs de campagne (utm_*) d'un lien partagé suivent.
  if (!project && answered) {
    let cible = null;
    try {
      cible = await fetchRedirection(villeSlug, categorySlug, projSlug);
    } catch (e) {
      answered = false;
      console.error('[fiche-ssr] Fetch redirection failed:', e);
    }
    if (cible) {
      return new Response(null, {
        status: 301,
        headers: { Location: cible + url.search, 'Cache-Control': 'public, max-age=0, must-revalidate' },
      });
    }
  }

  // Pas de projet. La base l'a dit : 404, et l'application affiche son écran
  // « Ce projet n'est pas en ligne » (le corps d'un 404 s'exécute comme un
  // autre). Elle n'a pas répondu : la coquille hors index, l'application
  // relira le projet elle-même.
  if (!project) {
    const response = await responsePromise;
    if (answered) return notFoundPage(response, PAGE_INCONNUE.projet);
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(response.body, { status: 200, headers });
  }

  // Récupérer projets liés + branding ville + page de référence + article markdown en parallèle
  const catLabel = categoryLabel(project.category, project.category_slug);
  let categorie = null;
  let reference = null;
  let articleMd = '';
  try {
    [related, cityBrand, categorie, reference, articleMd] = await Promise.all([
      fetchRelatedProjects(project.category, project.project_name, project.ville),
      fetchCityBranding(project.ville),
      fetchCategorie(project.ville, project.category),
      fetchReferenceSibling(project),
      fetchMarkdownArticle(project.markdown_url),
    ]);
  } catch (e) {
    console.error('[fiche-ssr] Fetch related/branding/reference failed:', e);
  }

  // Conversion markdown → HTML + texte brut (jamais bloquante : en cas d'échec,
  // repli sur la description seule)
  let articleHtml = '';
  let articlePlain = '';
  try {
    articleHtml = mdToHtml(articleMd);
    if (articleMd) {
      // Texte brut de l'article - repli pour les meta descriptions quand
      // le projet n'a pas de description propre
      articlePlain = stripMarkdown(
        sansEnTete(String(articleMd).replace(/\r\n?/g, '\n'))
          .replace(/::content-image[\t\x20]*\n---[\s\S]*?---\s*::/g, ' ')
          .replace(/::banner\{[^}]*\}/g, ' ')
      );
    }
  } catch (e) {
    console.error('[fiche-ssr] Rendu markdown échoué:', e);
  }

  // Récupérer la réponse d'origine (page statique, fetch lancé en amont)
  const response = await responsePromise;
  let html = await response.text();

  // Canonical URL - format propre /fiche/{ville}/{category_slug}/{slug}.
  // Un doublon (même ville, nom, catégorie) désigne la page de référence du
  // groupe : la page reste servie et indexable, Google consolide sur l'autre.
  const ref = (reference?.slug && reference?.category_slug && reference?.ville) ? reference : project;
  const canonical = `${BASE_ORIGIN}${adresseFiche(ref)}`;

  // Injecter le SEO dans le HTML
  html = injectIntoHtml(html, { project, category: project.category, catLabel, categorie, canonical, related, cityBrand, articleHtml, articlePlain });

  // Un espace retiré des moteurs (city_branding.indexable = false) : la page
  // reste servie et lisible par lien, mais dit aux robots de ne pas l'indexer
  const robots = cityBrand?.indexable === false
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1';
  html = html.replace(/(<meta\s+name="robots"\s+content=")[^"]*"/, (_, p1) => `${p1}${robots}"`);

  // Retourner la page enrichie avec cache court (les données changent).
  // Headers.set remplace l'en-tête de la coquille : recopiés dans un objet,
  // « content-type » et « Content-Type » partaient tous les deux, en liste
  const headers = new Headers(response.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'public, s-maxage=300, max-age=60, stale-while-revalidate=600');
  headers.set('X-Robots-Tag', robots);
  return new Response(html, { status: 200, headers });
};

export const config = {
  path: ['/fiche/', '/fiche/*/*/*'],
};
