/* L'article d'un projet, rendu en HTML par le serveur dans la fiche servie.
 * Même moteur que l'application (marked, retours à la ligne gardés), pour que
 * le texte ne bouge pas quand elle prend le relais. Elle nettoie ensuite son
 * HTML par DOMPurify, qui demande un navigateur ; ici, la sûreté vient d'avant
 * l'analyse : aucun « < » de l'article n'atteint marked, qui ne peut donc
 * rendre que ses propres balises. Du HTML écrit dans l'article s'affiche
 * comme du texte, sauf le saut de ligne. */
import { Marked, Renderer } from 'marked';
import { escAttr, escHtml, safeUrl } from '../edge-functions/_lib/seo.js';

const moteur = new Marked({
  breaks: true,
  renderer: {
    // Une adresse refusée (javascript:, data:…) ne laisse que son texte ;
    // `false` rend la main à marked, qui écrit le lien comme chez le client
    link({ href, tokens }) {
      return safeUrl(href) ? false : this.parser.parseInline(tokens);
    },
    image(jeton) {
      if (!safeUrl(jeton.href)) return this.parser.parseInline(jeton.tokens);
      return Renderer.prototype.image.call(this, jeton).replace('<img ', '<img loading="lazy" ');
    },
  },
});

/** L'article sans son en-tête YAML. Un document qui commence par un séparateur
    « --- » garde son introduction : seul un bloc « clé: valeur » est retiré. */
export function sansEnTete(md) {
  const fm = md.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*/);
  return fm && /^\w+\s*:/m.test(fm[1]) ? md.slice(fm[0].length) : md;
}

const REPERE = '@@GPMD@@';

/** Les blocs propres à nos articles (image légendée, encart), rendus à part et
    remplacés dans le texte par un repère, que `mdToHtml` résout à la fin. */
function extraireBlocs(md, blocs) {
  const poser = (html) => `\n\n${REPERE}B${blocs.push(html) - 1}${REPERE}\n\n`;
  return md
    .replace(/::content-image[\t\x20]*\n---([\s\S]*?)---\s*::/g, (_, yaml) => {
      const d = Object.fromEntries(yaml.split('\n').map((l) => l.trim().match(/^(\w+)\s*:\s*(.*)$/)).filter(Boolean).map((m) => [m[1], m[2]]));
      const src = safeUrl(d.imageUrl);
      if (!src) return '';
      const legende = d.caption ? `<figcaption>${escHtml(d.caption)}${d.credit ? ` - <em>${escHtml(d.credit)}</em>` : ''}</figcaption>` : '';
      return poser(`<figure><img src="${escAttr(src)}" alt="${escAttr(d.caption || '')}" loading="lazy">${legende}</figure>`);
    })
    .replace(/::banner\{type="[^"]+"\}([\s\S]*?)::/g, (_, texte) => poser(`<div>${escHtml(texte.trim().replace(/\n+/g, ' '))}</div>`))
    .replace(/^::$/gm, '')
    .replace(/:[\w-]+-link\{[^}]+\}/g, '');
}

/** Le plus haut titre de l'article devient un h2 (le h1 de la page est le nom
    du projet), les autres gardent leur rang par rapport à lui. */
function decalerTitres(tokens) {
  const titres = [];
  moteur.walkTokens(tokens, (t) => { if (t.type === 'heading') titres.push(t); });
  const ecart = 2 - Math.min(6, ...titres.map((t) => t.depth));
  for (const t of titres) t.depth = Math.min(t.depth + ecart, 6);
}

/** L'article Markdown d'un projet en HTML sûr. */
export function mdToHtml(article) {
  if (!article) return '';
  let md = String(article).replace(/\r\n?/g, '\n');
  // Le repère écrit dans l'article lui-même, retiré en boucle pour que des
  // occurrences imbriquées ne se reforment pas
  while (md.includes(REPERE)) md = md.replaceAll(REPERE, '');
  const blocs = [];
  md = extraireBlocs(sansEnTete(md), blocs)
    .replace(/<(https?:\/\/[^\s<>]+)>/g, '$1')
    .replace(/</g, '&lt;');
  const tokens = moteur.lexer(md);
  decalerTitres(tokens);
  return moteur.parser(tokens)
    .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
    .replace(/&amp;lt;/g, '&lt;') // dans du code, marked échappe une seconde fois
    .replace(new RegExp(`(?:<p>)?${REPERE}B(\\d+)${REPERE}(?:</p>)?`, 'g'), (_, i) => blocs[Number(i)] ?? '');
}
