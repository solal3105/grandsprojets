/* ============================================================================
   LA RECHERCHE ET LA LECTURE DE LA PRESSE

   Les articles de presse sur la commune, trouvés par la recherche du modèle
   puis lus comme les pages de la mairie.
   ============================================================================ */

import { slugify } from '../../../../admin-src/src/lib/securite.js';
import { normaliserUrl } from '../demo-exploration.mjs';
import { hoteLisible } from '../redaction.mjs';
import { lirePage } from './lecture.mjs';
import { looksLikeCode } from './liens.mjs';
import { logUsage, postOpenAI, readBody } from './openai.mjs';
import { PAGE_TEXT_BRUT_CHARS } from './reglages.mjs';
import { fetchCapped, UA } from './reseau.mjs';
import { hostOf, inChunks, stripHtml, unaccentLower } from './texte.mjs';
import { signalerSource } from './trouvailles.mjs';

/* ─── ÉTAGE PRESSE ───

   La presse locale documente des opérations que ni le site de la commune ni
   celui de l'intercommunalité n'exposent (relevé sur Quincieux : la
   requalification du centre-bourg validée par la Métropole n'existe que dans
   la presse régionale). Les flux Google News étant illisibles (leurs liens
   rendent une coquille JavaScript) et le flux Bing réservé par ses conditions
   à un usage personnel, la découverte passe par la recherche web d'OpenAI,
   déjà employée pour la rédaction : ses ANNOTATIONS portent les adresses
   réelles des articles cités, jamais le texte du modèle (invité à écrire une
   adresse, il écrit un titre - mesuré). Les articles sont ensuite lus un par
   un par le même lecteur que les pages de mairie, sans suivre aucun de leurs
   liens, et seuls les projets qui NOMMENT la commune sont versés. */
const PRESSE_ARTICLES_MAX = 8;
const PRESSE_TIMEOUT_MS = 90000;
// Ce qui n'est pas un article lisible : agrégateurs, réseaux, portails de
// marchés (déjà couverts par le BOAMP), encyclopédies et documents bruts
const HORS_PRESSE = /news\.google\.|\bbing\.com|facebook\.|twitter\.|\bx\.com|linkedin\.|instagram\.|youtube\.|wikipedi|wikimedia|centraledesmarches|marchesonline|francemarches|klekoon|pappers\.|societe\.com|\.pdf($|[?#])/i;

/* Les deux angles de la recherche. La presse raconte ce que la commune
   annonce ; les organismes publics autour d'elle publient ce qu'ils y
   construisent eux-mêmes, et que ni le site de la mairie ni celui de
   l'intercommunalité ne montrent : à Neuville-sur-Saône, le lycée (aménageur
   de la Région), la ligne de bus à haut niveau de service (la Région) et la
   zone d'activités (avis de l'autorité environnementale). */
const ANGLES = {
  presse: {
    consigne: (nom, contexte) => `Tu cherches des ARTICLES DE PRESSE en ligne (journaux, sites d'actualités locales ou régionales) qui décrivent des opérations d'aménagement urbain dans la commune de ${nom}${contexte} : requalification, logements, équipements publics, voirie, espaces publics. Fais au moins trois recherches distinctes avec des angles différents, et cite chaque article retenu. N'utilise NI le site de la commune elle-même, NI des documents PDF, NI des annuaires d'entreprises, NI des portails de marchés publics : uniquement des articles qui racontent une opération précise.`,
    question: (nom) => `Commune : ${nom}. Quels articles de presse en ligne décrivent ses opérations d'aménagement ? Cite-les.`,
  },
  officiel: {
    consigne: (nom, contexte) => `Tu cherches des PAGES OFFICIELLES en ligne, publiées par des organismes publics AUTRES que la commune de ${nom}${contexte} : la Région, le Département, l'intercommunalité, un syndicat, un aménageur public (société d'économie mixte, société publique locale, établissement public), l'autorité environnementale, la préfecture, un gestionnaire de transport. Elles décrivent une opération que cet organisme conduit ou finance dans la commune : lycée, collège, route, pont, ligne de transport, zone d'activités, logements, renouvellement urbain, équipement. Fais au moins trois recherches distinctes avec des angles différents, et cite chaque page retenue. N'utilise NI le site de la commune elle-même, NI des articles de presse, NI des documents PDF, NI des portails de marchés publics.`,
    question: (nom) => `Commune : ${nom}. Quelles pages d'organismes publics décrivent les opérations qu'ils conduisent dans cette commune ? Cite-les.`,
  },
};

async function chercher(cadre, commune, epciNom, mairieHost) {
  const contexte = [epciNom, commune.departement?.nom ? `département ${commune.departement.nom}` : '']
    .filter(Boolean).join(', ');
  const angle = ANGLES[cadre];
  const corps = {
    model: ARTICLE_MODEL,
    input: [{
      role: 'system',
      content: angle.consigne(commune.nom, contexte ? ` (${contexte})` : ''),
    }, {
      role: 'user',
      content: angle.question(commune.nom),
    }],
    max_output_tokens: 1600,
    /* Sortie LIBRE, à rebours de tout le reste du fichier : contrainte par un
       schéma, la réponse arrive sans annotations (mesuré), et les annotations
       sont la seule source d'adresses réelles. Le texte n'est jamais lu. */
    tools: [{ type: ARTICLE_OUTIL }],
  };
  const r = await postOpenAI(corps, PRESSE_TIMEOUT_MS);
  if (!r.ok) throw new Error(`recherche ${cadre} indisponible (${r.status})`);
  const data = JSON.parse(await readBody(r));
  logUsage(`${cadre}_recherche recherches=${(data.output || []).filter((o) => o.type === 'web_search_call').length}`, data.usage, data.model);
  const { annotations } = texteEtCitations(data);
  const vus = new Set();
  const articles = [];
  /* Le site de la commune et ses sous-domaines ne sont pas de la presse : la
     mairie est deja lue par l'exploration, et malgre la consigne le moteur de
     recherche cite volontiers villeurbanne.fr ou un sous-domaine municipal
     (releve sur Villeurbanne). La comparaison ignore le prefixe www. */
  const domaineMairie = String(mairieHost || '').replace(/^www\./, '');
  for (const a of annotations) {
    const url = String(a?.url || '');
    if (!/^https?:\/\//i.test(url) || HORS_PRESSE.test(url)) continue;
    const hote = hostOf(url);
    if (!hote) continue;
    const nu = hote.replace(/^www\./, '');
    if (domaineMairie && (nu === domaineMairie || nu.endsWith(`.${domaineMairie}`))) continue;
    const cle = normaliserUrl(url);
    if (vus.has(cle)) continue;
    vus.add(cle);
    articles.push({ url, title: String(a?.title || '').trim(), cadre });
    if (articles.length >= PRESSE_ARTICLES_MAX) break;
  }
  return articles;
}

/* Les deux recherches partent ensemble ; leurs pages se lisent en
   alternance, pour que l'échéance de lecture n'en coupe pas une seule. Une
   page citée par les deux n'est lue qu'une fois. */
async function chercherLaPresse(commune, epciNom, mairieHost) {
  const [presse, officiel] = await Promise.all(Object.keys(ANGLES).map((cadre) => chercher(cadre, commune, epciNom, mairieHost)
    .catch((e) => { console.warn(`[demo-generate] ${cadre} : ${e?.message}`); return null; })));
  if (!presse && !officiel) throw new Error('recherche indisponible');
  const vus = new Set();
  const pages = [];
  const longueur = Math.max(presse?.length || 0, officiel?.length || 0);
  for (let i = 0; i < longueur; i++) {
    for (const a of [presse?.[i], officiel?.[i]]) {
      if (!a || vus.has(normaliserUrl(a.url))) continue;
      vus.add(normaliserUrl(a.url));
      pages.push(a);
    }
  }
  return pages;
}

export async function moissonnerLaPresse(send, step, state, echeanceLecture = Infinity) {
  const { commune, mairie } = state;
  step('presse', 'start', 'Lecture de la presse et des organismes publics', 'Recherche des articles et des pages officielles qui documentent des opérations');
  let articles = [];
  try {
    articles = await chercherLaPresse(commune, state.epci?.nom, mairie.host);
  } catch (e) {
    console.warn(`[demo-generate] presse : recherche indisponible :: ${e?.message}`);
    step('presse', 'skip', 'Presse et organismes publics', 'recherche indisponible');
    return [];
  }
  if (!articles.length) {
    console.log(`[demo-generate] presse : aucune adresse d'article exploitable`);
    step('presse', 'skip', 'Presse et organismes publics', 'aucune page exploitable trouvée');
    return [];
  }
  console.log(`[demo-generate] presse : ${articles.length} page(s) a lire (${articles.map((a) => `${a.cadre} ${hostOf(a.url)}`).join(', ')})`);

  const slug = slugify(commune.nom);
  const mot = unaccentLower(commune.nom);
  const nommeLaCommune = (p) => {
    const meule = unaccentLower(`${p.title || ''} ${p.place || ''} ${p.address || ''} ${p.geo_query || ''} ${p.description || ''} ${p.evidence_quote || ''}`);
    return meule.includes(slug) || meule.includes(mot);
  };

  const recolte = [];
  let lues = 0;
  await inChunks(articles, 4, async (a) => {
    const page = await fetchCapped(a.url, { headers: UA }, 6000, 400000);
    if (!page) return;
    const texte = stripHtml(page.data).slice(0, PAGE_TEXT_BRUT_CHARS);
    // Un teaser d'article payant trop court ne peut fonder aucune citation
    if (texte.length < 400 || looksLikeCode(texte)) return;
    try {
      const lu = await lirePage(commune, { url: page.url, title: a.title, text: texte }, [], a.cadre);
      lues++;
      for (const p of lu.projets) {
        if (!nommeLaCommune(p)) continue;
        p.origine = a.cadre;
        p.sources = [{ url: p.source_url, type: a.cadre }];
        recolte.push(p);
        send({ type: 'ai-item', phase: 'ai1', title: p.title, quote: (p.evidence_quote || '').slice(0, 220), domain: hostOf(p.source_url) });
      }
      signalerSource(send, state.stats, { kind: a.cadre === 'presse' ? 'article' : 'page', title: a.title || hoteLisible(page.url), domain: hostOf(page.url) });
    } catch (e) {
      console.warn(`[demo-generate] presse : lecture perdue ${a.url} :: ${e?.message}`);
    }
  }, echeanceLecture);
  console.log(`[demo-generate] presse : ${lues} page(s) lue(s), ${recolte.length} projet(s) retenus`);
  step('presse', 'done', 'Presse et organismes publics dépouillés', `${lues} page(s) lue(s), ${recolte.length} opération(s) documentée(s)`);
  return recolte;
}
/* Le modèle de la recherche de presse, seul appel qui garde l'outil de
   recherche web : la rédaction n'en a plus. Mesure du 10/11/2026 sur les
   quatre communes du banc, étage presse rejoué en entier (recherche puis
   lecture des articles) : gpt-4.1-mini rapporte autant d'opérations qui
   nomment la commune que gpt-4.1 dans fin1 (2, 2, 2 et 3), dont le Vallon des
   Hôpitaux à Saint-Genis-Laval et la ZAC centre-ville de Noyal ; la recherche
   prend 4 à 5 s et lit 8 000 jetons de résultats au lieu de 17 500, au
   cinquième du prix. Une recherche web ne rend jamais deux fois les mêmes
   articles : la comparaison porte sur un tirage de chaque modèle. */
const ARTICLE_MODEL = process.env.DEMO_ARTICLE_MODEL || 'gpt-4.1-mini';
const ARTICLE_OUTIL = process.env.DEMO_ARTICLE_TOOL || 'web_search';
/* Texte et citations d'une réponse de l'API Responses, pour la recherche de
   presse. Les annotations sont la SEULE source d'adresses réelles : invité à
   remplir lui-même un champ d'URL, le modèle y écrit un jeton interne. */
function texteEtCitations(data) {
  const annotations = [];
  let texte = '';
  for (const item of data?.output || []) {
    for (const bloc of item?.content || []) {
      if (typeof bloc?.text === 'string') texte += bloc.text;
      if (Array.isArray(bloc?.annotations)) annotations.push(...bloc.annotations);
    }
  }
  return { texte: texte.trim(), annotations };
}
