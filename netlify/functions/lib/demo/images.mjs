/* ============================================================================
   LES IMAGES TROUVÉES POUR UN PROJET

   Les images d'une page ou d'un PDF, leurs dimensions et leur format, leur
   téléchargement et le dépôt de celles qui n'ont pas d'adresse.
   ============================================================================ */

import { deflateSync } from 'node:zlib';
import { sha256Hex } from '../http.mjs';
import { uploadToStorage } from './base.mjs';
import { typeImageReel } from './logo.mjs';
import { enFilePdf, pdfjs } from './pdf.mjs';
import { PDF_OCTETS_MAX } from './reglages.mjs';
import { FETCH_TIMEOUT_MS, fetchCapped, UA } from './reseau.mjs';
import { unaccentLower } from './texte.mjs';
import { IGN_HAUTEUR_PX, IGN_LARGEUR_PX } from './vue-aerienne.mjs';

// Contenu d'une meta-balise (og:image, twitter:image, og:description...), quel
// que soit l'ordre des attributs name/property et content
function metaContent(html, key) {
  const k = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`<meta[^>]+(?:name|property)=["']${k}["'][^>]+content=["']([^"']+)["']`, 'i').exec(html)?.[1]
    || new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["']${k}["']`, 'i').exec(html)?.[1]
    || null;
}


/* ─── ILLUSTRATIONS : trouver, mesurer et juger les images d'un projet ───

   Ce que faisait l'étape précédente, et pourquoi elle perdait les images
   (mesure du banc d'essai le 10/11/2026, sept communes, 99 fiches) :
   1. l'extraction ne voyait pas les images chargées à la demande. Dans
      `<img data-error-src="data:..." data-src="photo.jpg">`, le motif
      `(?:data-src|src)=` trouvait d'abord le `src=` de `data-error-src`, une
      image vide, et la vraie photo disparaissait. Les galeries (lien vers
      l'image en grand, `srcset`) et la balise `og:image:url` étaient ignorées ;
   2. les images partaient chez OpenAI sous forme d'adresse, et c'est OpenAI
      qui allait les chercher. Un seul refus du serveur faisait échouer tout
      l'appel : à Bègles, le site de la ville répond 403 à ce robot, et les
      seize fiches sont tombées en vue aérienne sans qu'aucune image ait été
      regardée ;
   3. seule la page principale du projet était lue, jamais ses autres sources
      ni les PDF qu'il cite.
   Désormais toutes les sources du projet sont ouvertes, chaque image est
   téléchargée et mesurée ici, puis envoyée au juge sous forme de données :
   une image illisible est écartée seule, sans emporter les autres. */

/* Deux niveaux de taille. En dessous du premier, c'est une icône ou une
   vignette de liste : agrandie à la largeur d'une fiche, elle serait
   illisible, on l'écarte. Entre les deux, l'image est petite pour une
   couverture (elle s'affiche sur toute la largeur d'une fiche de téléphone) :
   elle passe quand même devant le juge, mais ne sert que si aucune image du
   projet de bonne taille n'existe. Une vraie image un peu floue vaut mieux que
   la vue aérienne ; une icône agrandie, non. */
const ILLUS_LARGEUR_ICONE = 200;
const ILLUS_HAUTEUR_ICONE = 150;
const ILLUS_LARGEUR_MIN = 400;
/* Même logique pour le format. La couverture est recadrée au format de la vue
   aérienne (16/9) : une image qui n'en garderait pas le tiers est un bandeau,
   écarté ; une qui n'en garderait pas la moitié (une photo en hauteur) ne sert
   qu'à défaut d'une image mieux cadrée. */
const ILLUS_FORMAT_COUVERTURE = IGN_LARGEUR_PX / IGN_HAUTEUR_PX;
const ILLUS_PART_VISIBLE_MIN = 1 / 3;
const ILLUS_PART_VISIBLE_BONNE = 0.5;
// Variante visée dans un `srcset` : assez pour la couverture, sans télécharger
// l'original de plusieurs mégaoctets quand le site en propose une plus légère.
const ILLUS_LARGEUR_VISEE = 1000;
const ILLUS_OCTETS_MAX = 6000000;
const ILLUS_IMAGES_PAR_PDF = 4;
const IMAGE_FICHIER_RE = /\.(jpe?g|png|webp)$/i;

/* Largeur et hauteur d'une image, lues dans son en-tête. Seuls les formats que
   la vision accepte sont reconnus (JPEG, PNG, WebP) : le reste rend null. */
function dimensionsImage(buffer) {
  const type = typeImageReel(buffer);
  if (!type || !['jpg', 'png', 'webp'].includes(type.ext)) return null;
  const o = new Uint8Array(buffer);
  const u16be = (i) => (o[i] << 8) | o[i + 1];
  const u16le = (i) => o[i] | (o[i + 1] << 8);
  const u24le = (i) => o[i] | (o[i + 1] << 8) | (o[i + 2] << 16);
  const u32be = (i) => o[i] * 16777216 + (o[i + 1] << 16) + (o[i + 2] << 8) + o[i + 3];
  if (type.ext === 'png') return o.length >= 24 ? { ...type, w: u32be(16), h: u32be(20) } : null;
  if (type.ext === 'webp') {
    if (o.length < 30) return null;
    const bloc = String.fromCharCode(o[12], o[13], o[14], o[15]);
    if (bloc === 'VP8 ') return { ...type, w: u16le(26) & 0x3fff, h: u16le(28) & 0x3fff };
    if (bloc === 'VP8L') {
      const b = o[21] | (o[22] << 8) | (o[23] << 16) | (o[24] << 24);
      return { ...type, w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
    }
    if (bloc === 'VP8X') return { ...type, w: u24le(24) + 1, h: u24le(27) + 1 };
    return null;
  }
  // JPEG : on parcourt les segments jusqu'au premier en-tête de trame (SOFn)
  let i = 2;
  while (i + 9 < o.length) {
    if (o[i] !== 0xff) { i++; continue; }
    const m = o[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return { ...type, w: u16be(i + 7), h: u16be(i + 5) };
    }
    i += 2 + u16be(i + 2);
  }
  return null;
}

const partVisible = (w, h) => Math.min((w / h) / ILLUS_FORMAT_COUVERTURE, ILLUS_FORMAT_COUVERTURE / (w / h));

// Rend la raison du refus, ou null si l'image peut servir de couverture
function formatRefuse(w, h) {
  if (!w || !h || w < ILLUS_LARGEUR_ICONE || h < ILLUS_HAUTEUR_ICONE) return 'petite';
  if (partVisible(w, h) < ILLUS_PART_VISIBLE_MIN) return 'bandeau';
  return null;
}

// Image acceptée mais mal taillée pour une couverture : elle ne sert qu'à défaut
export const estSecondaire = (img) => img.w < ILLUS_LARGEUR_MIN || partVisible(img.w, img.h) < ILLUS_PART_VISIBLE_BONNE;

/* Même image sous deux tailles : les gestionnaires de contenu suffixent le nom
   du fichier par ses dimensions (`photo-400x267.jpg`). La clé les confond. */
export function cleImage(u) {
  return coverKey(u).replace(/-\d{2,5}x\d{2,5}(?=\.[a-z0-9]+$)/, '');
}

function decoderAttribut(v) {
  return String(v || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/gi, '"').replace(/&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

// Attributs d'une balise, dans l'ordre où ils sont écrits
function attributsDe(balise) {
  const a = {};
  const re = /([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let m;
  while ((m = re.exec(balise)) !== null) {
    const nom = m[1].toLowerCase();
    if (!(nom in a)) a[nom] = decoderAttribut(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return a;
}

/* Variante d'un `srcset` : la plus petite qui atteint la largeur visée, sinon
   la plus grande. Les entrées sont séparées par une virgule suivie d'une
   adresse et d'un descripteur, les adresses pouvant elles-mêmes contenir des
   virgules. */
function varianteDeSrcset(valeur) {
  const entrees = String(valeur || '').split(/,(?=\s*\S+(?:\s+\d+(?:\.\d+)?[wx])?\s*(?:,|$))/)
    .map((e) => e.trim().split(/\s+/))
    .filter((e) => e[0] && !/^data:/i.test(e[0]))
    .map(([url, d = '1x']) => ({ url, w: d.endsWith('w') ? parseFloat(d) : parseFloat(d) * ILLUS_LARGEUR_VISEE / 2 }));
  if (!entrees.length) return null;
  entrees.sort((a, b) => a.w - b.w);
  return (entrees.find((e) => e.w >= ILLUS_LARGEUR_VISEE) || entrees[entrees.length - 1]).url;
}

const estAdresseImage = (v) => {
  if (!v || /^data:/i.test(v)) return false;
  try { return IMAGE_FICHIER_RE.test(new URL(v, 'https://x.fr').pathname); } catch { return false; }
};

/* Images d'une page, dans l'ordre où un lecteur les voit : l'image de partage
   d'abord (celle que le site a choisie pour représenter la page), puis celles
   du contenu principal (<main> quand la page en a un). Pour chaque balise, la
   meilleure source disponible : variante d'un `srcset`, attribut de chargement
   différé, lien vers l'image en grand d'une galerie, puis `src`. Aucun tri sur
   le nom des fichiers : ce sont la taille mesurée, la récurrence sur le site et
   le juge visuel qui décident. */
export function imagesDuHtml(html, baseUrl) {
  const out = [];
  const vus = new Set();
  const pousser = (src, legende = '') => {
    if (!src || /^data:/i.test(src)) return;
    let abs;
    try { abs = new URL(src.trim(), baseUrl).toString(); } catch { return; }
    if (!/^https?:/.test(abs)) return;
    const cle = cleImage(abs);
    if (vus.has(cle)) return;
    vus.add(cle);
    out.push({ url: abs, legende: String(legende || '').replace(/\s+/g, ' ').trim().slice(0, 160) });
  };
  for (const k of ['og:image', 'og:image:url', 'og:image:secure_url', 'twitter:image', 'twitter:image:src']) {
    const v = metaContent(html, k);
    if (v) { pousser(decoderAttribut(v), 'image de partage de la page'); break; }
  }
  const principal = /<main[\s>][\s\S]*?<\/main>/i.exec(html)?.[0] || html;
  const re = /<(img|source|a)\b[^>]*>|url\(\s*['"]?([^'")]+)['"]?\s*\)/gi;
  let m;
  while ((m = re.exec(principal)) !== null) {
    if (m[2]) { if (estAdresseImage(decoderAttribut(m[2]))) pousser(decoderAttribut(m[2])); continue; }
    const tag = m[1].toLowerCase();
    const a = attributsDe(m[0]);
    const legende = a.alt || a['data-caption'] || a.title || a['aria-label'] || '';
    const srcset = a.srcset || a['data-srcset'] || a['data-lazy-srcset'];
    const differe = Object.entries(a).find(([k, v]) => k.startsWith('data-') && !k.includes('srcset') && estAdresseImage(v))?.[1];
    if (tag === 'a') {
      if (!estAdresseImage(a.href)) continue;
      pousser(varianteDeSrcset(a['data-srcset']) || a.href, legende);
    } else if (tag === 'source') {
      pousser(varianteDeSrcset(srcset), legende);
    } else {
      pousser(varianteDeSrcset(srcset) || differe || a.src, legende);
    }
  }
  return out;
}

/* Télécharge une image et la mesure. Rend { octets, ct, ext, w, h } ou
   { refus } avec la raison, pour que l'entonnoir dise où chaque image s'est
   perdue. La page d'où vient l'image est donnée comme provenance : certains
   serveurs refusent une image demandée sans elle. */
export async function telechargerImage(url, provenance, original = true) {
  const r = await fetchCapped(url, {
    headers: { ...UA, Accept: 'image/webp,image/png,image/jpeg;q=0.9,*/*;q=0.5', ...(provenance ? { Referer: provenance } : {}) },
  }, FETCH_TIMEOUT_MS, ILLUS_OCTETS_MAX, true);
  if (!r?.data?.byteLength) return { refus: 'chargement' };
  if (r.data.byteLength >= ILLUS_OCTETS_MAX) return { refus: 'lourde' };
  const d = dimensionsImage(r.data);
  if (!d) return { refus: 'format' };
  /* Une vignette dont le nom porte ses dimensions (`photo-300x200.jpg`) a
     presque toujours son original à côté, sans le suffixe : on le tente. */
  const sansTaille = url.replace(/-\d{2,5}x\d{2,5}(?=\.[a-z0-9]+(?:[?#]|$))/i, '');
  if (original && d.w < ILLUS_LARGEUR_MIN && sansTaille !== url) {
    const grand = await telechargerImage(sansTaille, provenance, false);
    if (!grand.refus && grand.w > d.w) return { ...grand, url: sansTaille };
  }
  const refus = formatRefuse(d.w, d.h);
  if (refus) return { refus, w: d.w, h: d.h };
  return { octets: new Uint8Array(r.data), ct: d.ct, ext: d.ext, w: d.w, h: d.h };
}

/* ── Images tirées des PDF du projet ──
   Un magazine municipal ou une présentation publique porte souvent la seule
   perspective d'un projet. On n'ouvre que la page qui contient la citation
   rattachée au projet : un magazine de soixante pages parle de vingt autres
   choses, et ses autres images n'ont aucune raison d'aller sur cette fiche. */
const compacter = (s) => unaccentLower(s).replace(/[^a-z0-9]+/g, '');

/* Pages d'un PDF qui contiennent une citation. Le texte est comparé sans
   espaces ni ponctuation, parce que l'extraction coupe les mots en fin de
   ligne (« sco-\nlaire ») ; trois fenêtres de quarante signes prises dans la
   citation suffisent à la reconnaître sans exiger qu'elle soit d'un seul tenant. */
function pagesDeLaCitation(textesDesPages, citations) {
  const fenetres = [];
  for (const c of citations) {
    const k = compacter(c);
    if (k.length < 30) continue;
    const L = Math.min(40, k.length);
    for (const debut of [0, Math.floor((k.length - L) / 2), k.length - L]) fenetres.push(k.slice(debut, debut + L));
  }
  if (!fenetres.length) return [];
  const pages = [];
  textesDesPages.forEach((t, i) => {
    const k = compacter(t);
    if (fenetres.some((f) => k.includes(f))) pages.push(i + 1);
  });
  return pages;
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(octets) {
  let c = 0xffffffff;
  for (let i = 0; i < octets.length; i++) c = CRC_TABLE[(c ^ octets[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/* Image brute d'un PDF (pixels décodés par pdf.js) enregistrée en PNG, réduite
   par moyenne de blocs entiers quand elle dépasse largement la largeur visée.
   Pas de bibliothèque d'image dans les fonctions : zlib suffit au PNG. */
function pixelsEnPng(data, w, h, canaux) {
  const k = Math.max(1, Math.floor(w / ILLUS_LARGEUR_VISEE));
  const W = Math.floor(w / k);
  const H = Math.floor(h / k);
  const gris = canaux === 1;
  const sortie = gris ? 1 : 3;
  const ligne = W * sortie + 1;
  const brut = Buffer.alloc(ligne * H);
  for (let y = 0; y < H; y++) {
    brut[y * ligne] = 0;
    for (let x = 0; x < W; x++) {
      for (let c = 0; c < sortie; c++) {
        let somme = 0;
        for (let dy = 0; dy < k; dy++) {
          const base = ((y * k + dy) * w + x * k) * canaux + c;
          for (let dx = 0; dx < k; dx++) somme += data[base + dx * canaux];
        }
        brut[y * ligne + 1 + x * sortie + c] = Math.round(somme / (k * k));
      }
    }
  }
  const bloc = (type, contenu) => {
    const corps = Buffer.concat([Buffer.from(type, 'ascii'), contenu]);
    const taille = Buffer.alloc(4); taille.writeUInt32BE(contenu.length);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(corps));
    return Buffer.concat([taille, corps, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = gris ? 0 : 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloc('IHDR', ihdr), bloc('IDAT', deflateSync(brut)), bloc('IEND', Buffer.alloc(0)),
  ]);
  return { octets: new Uint8Array(png), ct: 'image/png', ext: 'png', w: W, h: H };
}

/* Images de la page d'un PDF qui cite le projet. Passe par la même file que la
   lecture des PDF : pdf.js chargé une fois, un document en mémoire à la fois. */
export function imagesDuPdf(url, citations) {
  return enFilePdf(async () => {
    const r = await fetchCapped(url, { headers: UA }, 20000, PDF_OCTETS_MAX, true);
    if (!r?.data || r.data.byteLength >= PDF_OCTETS_MAX) return { refus: 'chargement', images: [] };
    const octets = new Uint8Array(r.data);
    if (String.fromCharCode(...octets.slice(0, 5)) !== '%PDF-') return { refus: 'pas un pdf', images: [] };
    let pdf = null;
    try {
      const { extractText, extractImages, getDocumentProxy } = await pdfjs();
      pdf = await getDocumentProxy(octets);
      const { text } = await extractText(pdf, { mergePages: false });
      const pages = pagesDeLaCitation(Array.isArray(text) ? text : [String(text || '')], citations).slice(0, 2);
      if (!pages.length) return { refus: 'citation introuvable', images: [] };
      const images = [];
      const refus = [];
      for (const n of pages) {
        for (const im of await extractImages(pdf, n)) {
          const motif = formatRefuse(im.width, im.height);
          if (motif) { refus.push(motif); continue; }
          if (![1, 3, 4].includes(im.channels)) { refus.push('format'); continue; }
          images.push({ ...pixelsEnPng(im.data, im.width, im.height, im.channels), page: n });
          if (images.length >= ILLUS_IMAGES_PAR_PDF) break;
        }
        if (images.length >= ILLUS_IMAGES_PAR_PDF) break;
      }
      return { pages, images, refusImages: refus };
    } catch (e) {
      console.warn(`[demo-media] PDF illisible pour ses images : ${url} :: ${e?.message}`);
      return { refus: 'illisible', images: [] };
    } finally {
      try { await pdf?.destroy(); } catch { /* déjà libéré */ }
    }
  });
}

/* Une image tirée d'un PDF n'a pas d'adresse : elle est déposée là où la phase
   de création ira la chercher. En production, dans le stockage public ; sur le
   banc d'essai (aucune écriture permise), sur le disque à côté des états. */
export async function deposerImage(img) {
  const nom = `${(await sha256Hex(img.octets)).slice(0, 24)}.${img.ext}`;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return uploadToStorage(`demo/illustrations/${nom}`, img.octets, img.ct);
  }
  if (process.env.DEMO_ETATS_DIR) {
    const fs = await import('node:fs');
    const dossier = `${process.env.DEMO_ETATS_DIR}-images`;
    fs.mkdirSync(dossier, { recursive: true });
    fs.writeFileSync(`${dossier}/${nom}`, img.octets);
    return `${dossier}/${nom}`;
  }
  return null;
}

/* Les CMS servent la même photo sous plusieurs URL (vignettes de cache
   suffixées d'une empreinte : "web-parking-3d6e6237.png" et
   "web-parking-450dc1de.png"). Comparer les URL brutes laissait passer des
   doublons, et une photo de parking se retrouvait sur un projet de rue.

   Une image servie par un SERVICE n'a pas de nom de fichier : toutes les vues
   aériennes de la Géoplateforme partagent le chemin `/wms-r/wms` et ne se
   distinguent que par leur cadrage, qui est dans la chaîne de requête. Sans le
   cas ci-dessous, la première vue aérienne d'une génération passait et TOUTES
   les suivantes étaient rejetées comme doublons, silencieusement. La chaîne de
   requête n'entre dans la clé que lorsque le nom de fichier ne dit rien, pour
   ne pas rouvrir la porte aux vignettes de cache que ce garde-fou attrape. */
const NOM_DE_FICHIER_IMAGE = /\.[a-z0-9]{2,5}$/;

export function coverKey(u) {
  try {
    const url = new URL(u);
    const p = decodeURIComponent(url.pathname).toLowerCase();
    const file = p.slice(p.lastIndexOf('/') + 1);
    const normalise = file.replace(/-[0-9a-f]{6,}(?=\.[a-z0-9]+$)/, '').replace(/[\s_]+/g, '-');
    if (NOM_DE_FICHIER_IMAGE.test(normalise)) return normalise;
    return `${p}?${url.search.slice(1).toLowerCase()}`;
  } catch { return u; }
}
