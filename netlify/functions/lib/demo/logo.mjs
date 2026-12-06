/* ============================================================================
   LE LOGO ET LA COULEUR DE LA COMMUNE

   Le vrai type d'une image, la couleur d'un logo, et le choix par le modèle
   du logo et de la couleur de l'espace.
   ============================================================================ */

import { OPENAI_VISION_MODEL, openAIStructured } from './openai.mjs';

/* Une couleur ne devient celle de l'espace que si elle peut porter des boutons
   et des titres sur fond clair. Le controle ne rejetait que le blanc et le noir
   exacts : la meta theme-color de Vénissieux, « #D5E0EB », un bleu-gris de fond
   d'ecran, prenait ainsi la place du rouge de son logo. Une teinte trop claire,
   trop sombre ou trop peu saturee est ecartee, et c'est alors la couleur lue
   par le juge visuel sur le logo qui sert. Rend la couleur normalisee en
   #rrggbb, ou null. */
export function couleurUtilisable(brute) {
  let hex = String(brute || '').trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(hex)) hex = `#${hex.slice(1).split('').map((c) => c + c).join('')}`;
  hex = hex.slice(0, 7);
  if (!/^#[0-9a-f]{6}$/.test(hex)) return null;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [haut, bas] = [Math.max(r, g, b), Math.min(r, g, b)];
  // Clarte au sens HSL : un ambre franc (#F59E0B) reste admis, un bleu-gris de
  // fond d'ecran (#D5E0EB) ou un jaune pale sont ecartes
  const clarte = (haut + bas) / 2;
  if (clarte > 0.78 || clarte < 0.08) return null;
  if (haut - bas < 0.15) return null;
  return hex;
}
// Formats rejetes par la vision gpt-4o : un seul suffit a faire echouer TOUT
// l'appel (png/jpeg/webp/gif uniquement acceptes)
const VISION_UNSUPPORTED_RE = /\.(svg|avif|tiff?|ico|bmp|heic|heif)(\?|#|$)/i;

/* Nature REELLE d'un fichier image, lue dans ses premiers octets.
   Se fier a l'en-tete `content-type` trompait dans les deux sens : un serveur
   qui rend une page d'erreur en annoncant `image/png`, ou une image annoncee
   en `text/plain` par un CDN mal configure. La signature binaire tranche, et
   donne au passage la bonne extension de fichier. */
export function typeImageReel(buffer) {
  const o = new Uint8Array(buffer, 0, Math.min(64, buffer.byteLength));
  const debute = (...octets) => octets.every((v, i) => o[i] === v);
  if (debute(0x89, 0x50, 0x4e, 0x47)) return { ext: 'png', ct: 'image/png' };
  if (debute(0xff, 0xd8, 0xff)) return { ext: 'jpg', ct: 'image/jpeg' };
  if (debute(0x47, 0x49, 0x46, 0x38)) return { ext: 'gif', ct: 'image/gif' };
  if (debute(0x00, 0x00, 0x01, 0x00)) return { ext: 'ico', ct: 'image/x-icon' };
  if (debute(0x52, 0x49, 0x46, 0x46) && o[8] === 0x57 && o[9] === 0x45) return { ext: 'webp', ct: 'image/webp' };
  // SVG : du texte, qui commence par une declaration XML, un commentaire ou la
  // balise racine, parfois apres quelques espaces ou un BOM.
  const tete = new TextDecoder('utf-8', { fatal: false }).decode(o).replace(/^﻿/, '').trimStart().toLowerCase();
  if (tete.startsWith('<?xml') || tete.startsWith('<svg') || tete.startsWith('<!doctype svg')) {
    return { ext: 'svg', ct: 'image/svg+xml' };
  }
  return null;
}

/* Couleur de marque d'un logo SVG : la couleur saturée la plus présente dans
   ses attributs et ses styles, en ignorant les blancs, noirs et gris. Rend
   null si le logo est monochrome. Sans IA : le fichier dit tout. */
export function couleurDepuisSvg(texte) {
  const t = String(texte || '');
  const comptes = new Map();
  const re = /(?:fill|stop-color|stroke)\s*[:=]\s*["']?\s*(#[0-9a-f]{3}(?:[0-9a-f]{3})?|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\))/gi;
  let m;
  while ((m = re.exec(t)) !== null) {
    let hex = m[1].toLowerCase();
    if (hex.startsWith('rgb')) {
      const [r, g, b] = hex.match(/\d+/g).map((n) => Math.min(255, parseInt(n, 10)));
      hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
    } else if (hex.length === 4) {
      hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
    }
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    // Saturation et luminosité : ni gris, ni presque blanc, ni presque noir
    if (max === 0 || (max - min) / max < 0.25 || max < 40 || (min > 225)) continue;
    comptes.set(hex, (comptes.get(hex) || 0) + 1);
  }
  if (!comptes.size) return null;
  return [...comptes.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

/* Logo de la commune ET sa couleur, en UN SEUL appel de vision.

   Deux corrections en une. D'abord le choix du logo : le scoring texte ne peut
   pas voir qu'une image est la version blanche du logo, destinee aux fonds
   sombres et donc invisible sur l'interface claire de la carte ; un modele qui
   regarde l'image le voit. Ensuite le cout : l'ancien appel couleur envoyait
   une image SANS `detail: 'low'`, soit environ 1 100 tokens, alors que le meme
   fichier documente 400 lignes plus loin que 85 tokens suffisent a juger une
   image. Quatre candidats en detail bas coutent donc MOINS que l'ancien appel
   a un seul candidat en pleine resolution.

   Mesure a l'origine de ce changement : sur les 22 communes generees, 13
   gardaient le vert Open Projets faute de couleur trouvee, et les 3 dont le
   logo etait un .ico n'avaient meme pas droit a l'appel. */
const LOGO_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    best_index: { type: 'integer', description: 'Index du vrai logo de la commune, -1 si aucune image ne l\'est' },
    color: { type: 'string', description: 'Couleur de marque dominante du logo choisi, en #RRGGBB. Chaîne vide si le logo est uniquement blanc, noir ou gris.' },
  },
  required: ['best_index', 'color'],
};

/* `icones` : les icones declarees par le site pour l'onglet du navigateur.
   Elles sont presentees APRES les candidats logo, et le juge ne peut en retenir
   une qu'a defaut de logo. Le verdict dit d'ou vient l'image retenue
   (`source` : 'logo', 'icone' ou 'aucun') : l'appelant s'en sert pour ne plus
   installer, en repli, une image que le juge a ecartee. */
export async function choisirLogoEtCouleur(candidats, icones = []) {
  const logos = (candidats || []).filter((u) => u && !VISION_UNSUPPORTED_RE.test(u)).slice(0, 4);
  const marques = (icones || []).filter((u) => u && !VISION_UNSUPPORTED_RE.test(u) && !logos.includes(u)).slice(0, 3);
  const usables = [...logos, ...marques];
  if (!usables.length) return null;
  try {
    const consigneIcones = marques.length
      ? `\n\nLes images ${logos.length} à ${usables.length - 1} sont les icônes que le site déclare pour l'onglet du navigateur. Une icône n'est retenue qu'en dernier recours, si aucune image précédente n'est le logo de la commune, et seulement si elle porte l'identité de la commune (monogramme, blason, marque). Écarte toute icône générique : pictogramme d'installation d'application (« Default App », « Get the app »), image fournie par un module technique, forme neutre sans rapport avec la commune.`
      : '';
    const content = [{
      type: 'input_text',
      text: `Voici ${usables.length} image(s) numérotée(s) de 0 à ${usables.length - 1}, prises sur le site d'une mairie française.

Choisis celle qui est le LOGO OFFICIEL DE LA COMMUNE (son nom, son blason ou sa marque). Écarte : les logos de labels et de partenaires (« Ville active et sportive », « Villes fleuries »), les couvertures de magazine municipal, les bandeaux, les pictogrammes d'interface.

Écarte aussi toute version BLANCHE ou monochrome claire du logo : elle est faite pour un fond sombre et serait invisible sur une interface claire. Ne la retiens jamais, même si c'est la seule image disponible : réponds -1 plutôt.${consigneIcones}

Réponds -1 si aucune de ces images n'est le logo de la commune.

color : la couleur de marque la plus saturée et identitaire du logo choisi, en #RRGGBB, en ignorant le blanc, le noir et les gris. Chaîne vide s'il n'y en a pas.`,
    }];
    usables.forEach((url, i) => {
      content.push({ type: 'input_text', text: `Image ${i}` });
      // detail 'low' : 85 tokens par image au lieu d'environ 1 100
      content.push({ type: 'input_image', image_url: url, detail: 'low' });
    });
    const out = await openAIStructured([{ role: 'user', content }], 'logo_commune', LOGO_SCHEMA, 80, 30000, 0.2, OPENAI_VISION_MODEL);

    const idx = out.best_index;
    const logoUrl = (typeof idx === 'number' && idx >= 0 && idx < usables.length) ? usables[idx] : null;
    const source = !logoUrl ? 'aucun' : (idx < logos.length ? 'logo' : 'icone');
    // Meme exigence que pour la couleur declaree par le site : ni trop claire,
    // ni trop sombre, ni grise
    return { logoUrl, source, themeColor: couleurUtilisable(out.color) };
  } catch (e) {
    console.warn('[demo-generate] choix du logo :', e?.message);
    return null;
  }
}
