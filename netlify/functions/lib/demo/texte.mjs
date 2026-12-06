/* ============================================================================
   LE TEXTE ET LES DATES DU GÉNÉRATEUR DE DÉMO

   Normalisation, texte d'une page HTML, mots distinctifs d'un titre, dates
   lisibles : des calculs purs, partagés par toutes les étapes.
   ============================================================================ */

// Normalisation et vocabulaire generique, partages par le rattachement des
// images, le dedoublonnage et la localisation.
// Les TYPES d'equipement en font partie : « complexe sportif » ne designe
// aucun equipement precis, et l'annuaire rend le premier venu (a Mazamet,
// interroge sur « complexe sportif », il rend celui de la Chevaliere).
export const unaccentLower = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const GENERIC_PROJECT_WORDS = /^(projet|travaux|amenagement|renovation|construction|extension|rehabilitation|demolition|reconstruction|creation|requalification|vegetalisation|batiment|centre|espace|locaux|groupe|nouvelle|nouveau|commune|ville|complexe|sportif|sportive|gymnase|stade|equipement)$/;
export const communeHost = (u) => { try { return new URL(u).host; } catch { return 'la mairie'; } };



export function stripHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    // Les pages sont plafonnees au telechargement : quand la coupure tombe au
    // milieu d'un <script>, sa balise fermante manque, les regex ci-dessus ne
    // matchent plus et tout le JavaScript ressortait comme du "texte source"
    // (releve : un extrait d'article de presse commencant par "use strict").
    .replace(/<script[\s\S]*$/i, ' ')
    .replace(/<style[\s\S]*$/i, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    /* Les accents ecrits en entites nommees se RECOMPOSENT : la lettre, puis le
       signe diacritique correspondant, et la normalisation Unicode en fait le
       caractere francais attendu. Ces entites etaient jusqu'ici remplacees par
       une espace, avec tout le reste : « T&eacute;l&eacute;charger » arrivait au
       modele sous la forme « T l charger », et une page entiere ecrite ainsi
       perdait ses accents en meme temps qu'elle gagnait des mots coupes en
       deux. */
    .replace(/&([a-zA-Z])(acute|grave|circ|uml|cedil|tilde|ring);/g,
      (_, lettre, signe) => `${lettre}${ACCENTS[signe]}`.normalize('NFC'))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&(?:quot|apos|#39);/gi, "'")
    .replace(/&[a-z]+\d*;/gi, ' ')
    /* Une image écrite en clair dans le texte (« data:image/png;base64,... »,
       souvent une balise échappée en entités, que le retrait des balises ne
       voit pas) n'est pas du texte : sur la page de la chapelle de Chuzelles,
       84 000 signes d'image prenaient presque toute la place de lecture du
       projet. */
    .replace(/data:[\w.+-]+\/[\w.+-]+;base64,[A-Za-z0-9+/=]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Signes diacritiques combinants, pour recomposer les entites nommees
const ACCENTS = {
  acute: '\u0301', grave: '\u0300', circ: '\u0302',
  uml: '\u0308', cedil: '\u0327', tilde: '\u0303', ring: '\u030A',
};

export function hostOf(u) {
  try { return new URL(u).host.replace(/^www\./, ''); } catch { return ''; }
}

/* Les lots s'enchainent EN SERIE : un lot lent retarde tous les suivants. Sur
   un site dont chaque page pese 190 Ko et repond en 2 s, dix lots de six
   suffisaient a depasser a eux seuls le mur d'invocation. `echeance` arrete la
   serie proprement et rend ce qui a deja ete collecte, au lieu de laisser
   l'invocation se faire tuer avec tout son travail. */
export async function inChunks(items, size, worker, echeance = Infinity) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    if (Date.now() >= echeance) {
      console.warn(`[demo-generate] echeance atteinte : ${items.length - i} element(s) sur ${items.length} non traites`);
      break;
    }
    out.push(...await Promise.all(items.slice(i, i + size).map(worker)));
  }
  return out;
}

/* Une date partielle (AAAA, AAAA-MM) ou complète, lue sans fuseau. Rendue
   vide si elle n'a pas cette forme. */
export function dateIso(iso) {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(String(iso || '').trim());
  if (!m || Number(m[2] || 1) > 12 || Number(m[3] || 1) > 31) return null;
  return { annee: m[1], mois: m[2] || '', jour: m[3] || '' };
}

// 2026-08-20 → « 20 août 2026 », 2026-08 → « août 2026 », 2026 → « 2026 »
export function dateLisible(iso) {
  const d = dateIso(iso);
  if (!d) return '';
  const date = new Date(`${d.annee}-${d.mois || '01'}-${d.jour || '01'}T12:00:00Z`);
  if (d.jour) return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  if (d.mois) return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return d.annee;
}

export const aujourdhuiEnLettres = () => new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/* Le lieu trouvé porte-t-il un mot du lieu cherché ?

   C'est le seul contrôle qui interroge la PERTINENCE du résultat, là où les
   trois garde-fous existants ne testent que sa géographie. Les annuaires font
   de la correspondance approchée : interrogés sur « Hôtel de Ville », ils
   rendent volontiers un arrêt de bus « Centre Ville - Jean Jaurès », qui est
   dans la commune, de taille normale, sur une position libre, et n'a rien à
   voir. Mesuré sur Conflans : c'était la dernière punaise fausse de la carte.

   La comparaison ignore les mots trop courts et le vocabulaire d'aménagement,
   « ville » et « centre » compris : sans cela, « Hôtel de Ville » et « Centre
   Ville » se ressembleraient. Quand la requête ne contient que des mots
   génériques, on ne rejette rien : il n'y a alors rien à comparer, et un refus
   serait arbitraire. */
const MOT_SIGNIFICATIF_MIN = 4;

/* Le NOM DE LA COMMUNE n'est pas un mot du lieu : c'est le cadre de la
   recherche, que chaque requête porte déjà. Compté comme significatif, il
   faisait passer n'importe quoi. Mesuré sur Mazamet : « complexe sportif de
   Mazamet », débarrassé de son préfixe, devenait « Mazamet » et rendait
   l'arrêt de bus « Mazamet » de l'avenue Charles Sabatié ; « RD 118 Mazamet »
   rendait l'avenue du Maréchal Foch, que la départementale traverse, pour un
   belvédère situé à deux kilomètres dans la montagne. Les deux résultats
   portaient le mot « Mazamet », donc passaient le contrôle de pertinence. */
export function motsSignificatifs(s, communeNom = '') {
  const motsDeLaCommune = new Set(unaccentLower(communeNom).split(/[^a-z0-9]+/));
  return new Set(
    unaccentLower(s).split(/[^a-z0-9]+/)
      .filter((w) => w.length >= MOT_SIGNIFICATIF_MIN && !GENERIC_PROJECT_WORDS.test(w) && !motsDeLaCommune.has(w))
  );
}

// Mots d'un titre qui identifient reellement un projet (toponymes, noms
// d'equipements), une fois retire le vocabulaire d'amenagement
export function distinctiveWords(titre) {
  return [...new Set(
    unaccentLower(titre).split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && !GENERIC_PROJECT_WORDS.test(w))
  )];
}

/* Les entités d'une valeur d'attribut HTML (« &amp; » dans une adresse). */
export function decoderAttribut(v) {
  return String(v || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/gi, '"').replace(/&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

/* Les attributs d'une balise, nom en minuscules, valeur décodée ; le premier
   écrit l'emporte. La valeur se lit entre guillemets doubles, simples, ou SANS
   guillemets : les sites minifiés les retirent (« <a class=logo> »,
   « <img src=/assets/logo.svg> », relevé sur Rennes), et une lecture limitée
   aux valeurs entre guillemets ne voyait ni la classe ni l'adresse. */
export function attributsDe(balise) {
  const a = {};
  const re = /([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let m;
  while ((m = re.exec(balise)) !== null) {
    const nom = m[1].toLowerCase();
    if (!(nom in a)) a[nom] = decoderAttribut(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return a;
}
