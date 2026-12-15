/* ============================================================================
   LE RATTACHEMENT DES PROJETS AUX LIEUX

   Le modèle désigne, pour chaque projet, le lieu du répertoire qui le porte.
   ============================================================================ */

import { modeleQuiRaisonne, openAIStructured } from './openai.mjs';
import { unaccentLower } from './texte.mjs';

/* ─── Rattachement des projets au répertoire, par l'IA ─── */
const RATTACHEMENT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    rattachements: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          projet: { type: 'integer' },
          situation: { type: 'string', description: 'Les mots de la source qui disent où se fait CE projet, recopiés (rue, équipement, secteur, angle de rues, lieux-dits). Chaîne vide si la source ne le dit pas.' },
          lieux: {
            type: 'array',
            description: 'Le ou les lieux du répertoire qui sont le projet ou qui le portent. Liste vide si aucun.',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                index: { type: 'integer' },
                nom: { type: 'string', description: 'Le nom du lieu tel qu\'il est écrit dans le répertoire, recopié.' },
              },
              required: ['index', 'nom'],
            },
          },
          croisement: { type: 'boolean', description: 'Vrai si le projet est à l\'angle des deux voies données dans lieux.' },
          adresse_du_projet: { type: 'boolean', description: 'Vrai si l\'adresse numérotée fournie pour ce projet est bien celle où il se fait (et non celle d\'un guichet, du siège d\'un maître d\'ouvrage ou d\'un lieu de consultation).' },
        },
        required: ['projet', 'situation', 'lieux', 'croisement', 'adresse_du_projet'],
      },
    },
  },
  required: ['rattachements'],
};
/* Au-delà, la liste de projets d'un même appel est découpée en lots envoyés
   en parallèle. Chaque lot relit le répertoire entier, mais c'est la longueur
   de la RÉPONSE qui fait la durée : à Vienne, un lot de 22 projets (800 jetons
   en sortie) a dépassé 18 s et sa reprise a porté la tranche à 27 s. Un seul
   essai par tranche : un lot qui n'a pas répondu est repris à la suivante. */
const RATTACHEMENT_LOT = 15;
export const RATTACHEMENT_TIMEOUT_MS = 19000;
const RATTACHEMENT_LIEUX_MAX = 4;
/* Le modèle du rattachement, le poste le plus cher de la génération (un
   répertoire de 10 000 à 17 000 jetons relu à chaque lot) : gpt-5.4-mini, avec
   un raisonnement court, depuis le banc du 15/12/2026. Six relevés réels
   (Crémieu, Behren, Neuville, Quincieux deux fois, Villefranche-sur-Saône),
   114 projets, deux passages par modèle, les 80 projets où les réponses
   divergeaient notés à l'aveugle (2 le bon lieu, 1 juste mais imprécis, 0
   aucun lieu, -2 un mauvais endroit) : gpt-4o 1,53 et 2 projets mal placés
   sur 166 réponses, gpt-4.1 1,55 et 5, gpt-5.4-mini raisonnant 1,46 et 1,
   le même sans raisonnement 1,17 et 13, gpt-4.1-mini 1,05 et 19,
   gpt-5.4-nano 0,66 et 27. gpt-5.4-mini coûte trois fois moins que gpt-4o et
   répond plus vite (11 s au pire contre 16 s, sous les 19 s du lot) ; il
   laisse un peu plus souvent un projet sans lieu (le lycée Hurlevent de
   Behren, le parvis du Marché couvert de Villefranche).
   Mesures précédentes, du 10/11/2026, qui avaient gardé gpt-4o :
   Rejoué sur les états réels de fin1 (quatre communes, 117 projets, même
   répertoire et mêmes extraits pour chaque modèle) :
   - gpt-4.1, 20 % moins cher, rattache 103 projets au même lieu que gpt-4o.
     Il en gagne quelques-uns (la mairie de Faugères, l'angle avenue Berthelot
     et quai Pasteur du city stade d'Estressin, la ZAC Centre-ville de Noyal)
     et en perd (le boulevard du Rhône rabattu sur la rue du Rhône du centre,
     l'école neuve de Faugères posée sur la salle du Palais de Bacchus). Mais
     il recopie dans « situation » des phrases entières là où gpt-4o donne le
     nom du lieu (« restauration de l'église Saint-Christophe de Faugères »
     contre « Église Saint-Christophe », « Travaux sur le pont de la Seiche »
     contre « Pont de la Seiche »), et il la remplit pour des projets que
     gpt-4o laisse sans lieu (« jardin communautaire », « zone inondable »).
     Or cette situation est la requête du dernier recours, Nominatim : en
     génération complète, l'église Saint-Christophe, projet de référence de
     Faugères, est restée sans emplacement ;
   - gpt-4.1-mini laisse cinq projets de Noyal sans lieu (dont l'église
     Saint-Léonard et la D82 du réseau express vélo) et en place trois à faux
     à Vienne (square Albert Vassy, boulevard des Alpes, Estressin).
   Le cache d'OpenAI aurait pu diviser le prix du répertoire, identique d'un
   lot à l'autre : avec une clé de routage (prompt_cache_key) et le deuxième
   lot envoyé 0,8 s, 1,5 s, 4 s puis 9 s après le premier, gpt-4.1 n'a servi
   aucun jeton depuis son cache, gpt-4.1-mini 7 000 sur 9 000. Les essais
   n'ont pas porté sur gpt-4o. */
const RATTACHEMENT_MODEL = process.env.DEMO_RATTACHEMENT_MODEL || 'gpt-5.4-mini';
/* Les jetons de raisonnement comptent dans le plafond de la réponse. Un modèle
   choisi par la variable qui ne raisonne pas garde la température 0. */
const RATTACHEMENT_REGLAGES = modeleQuiRaisonne(RATTACHEMENT_MODEL) ? { reasoning: { effort: 'low' } } : {};
const RATTACHEMENT_RAISONNEMENT_MAX = 4000;
/* L'extrait entier part à l'IA (1 800 signes autour de la citation) : le
   cœur seul coupait justement les phrases qui situent. Mesuré à Noyal : « à
   l'angle de la rue du Gué et de la rue des Thermes » (Dialog) et la liste
   des secteurs du chantier d'eau potable tombaient hors des 700 signes gardés. */
async function rattacherUnLot(commune, lieux, projets) {
  const liste = lieux.map((l, i) => `${i}|${l.n}${l.t ? `|${l.t}` : ''}`).join('\n');
  const system = `Tu situes des projets de la commune de ${commune.nom} sur sa carte. Voici le répertoire des lieux de la commune relevés dans les données nationales de l'IGN et dans l'open data des collectivités (opérations d'aménagement, zones d'aménagement concerté, secteurs de projet), un par ligne : index|nom|nature.

${liste}

Pour chaque projet, recopie d'abord dans « situation » les mots de la source qui disent où il se fait. Puis donne dans « lieux » l'index et le nom recopié de chaque lieu du répertoire nommé dans cette situation, et d'abord du lieu du répertoire qui EST le projet ou qui le porte : la voie où ont lieu les travaux, l'équipement construit ou rénové, la zone d'activités, le quartier ou le lieu-dit aménagé, la route numérotée qu'emprunte une liaison. Un quartier ou une ZAC dont le nom manque au répertoire n'empêchent pas le rattachement : donne les voies que la source cite comme celles de ce quartier ou de ce projet (voies nouvelles, voies aménagées). Un même lieu peut s'écrire autrement dans la source (« RD82 » pour « D82 », « école Le Chat Perché » pour « École Primaire le Chat Perche ») : rattache-le quand même. Le répertoire décrit la commune d'aujourd'hui : un équipement récent peut y figurer déjà, et un objet sans nom y est désigné par sa nature quand il est le seul de son espèce dans la commune. Quand le projet couvre plusieurs voies ou plusieurs sites nommés, donne-les tous, ${RATTACHEMENT_LIEUX_MAX} au plus.

Quand la source situe le projet à l'angle ou au carrefour de deux voies du répertoire, donne ces deux voies dans « lieux » et mets « croisement » à vrai ; sinon « croisement » est faux.

Laisse « lieux » vide quand aucun lieu du répertoire ne porte le projet. Ne choisis jamais un lieu que la source cite à propos d'autre chose, un lieu voisin faute de mieux, ni l'adresse d'un guichet, d'une permanence ou d'un lieu où l'on consulte un dossier : une position fausse est pire qu'une absence.`;
  const user = JSON.stringify(projets.map(({ k, p }) => ({
    projet: k,
    titre: p.title,
    lieu: p.place || '',
    adresse: p.address || '',
    requete: p.geo_query || '',
    extrait: String(p.source_excerpt || '').replace(/\s+/g, ' '),
  })), null, 1);
  const out = await openAIStructured([{ role: 'system', content: system }, { role: 'user', content: user }],
    'rattachement_lieux', RATTACHEMENT_SCHEMA, RATTACHEMENT_RAISONNEMENT_MAX + 120 * projets.length, RATTACHEMENT_TIMEOUT_MS,
    0, RATTACHEMENT_MODEL, 1, RATTACHEMENT_REGLAGES);
  return out.rattachements || [];
}

/* L'index rendu par l'IA est contrôlé par le nom qu'elle recopie. Dans une
   liste de plusieurs centaines de lieux classés par ordre alphabétique, elle
   se trompe parfois d'une ligne : à Noyal, « rue des Thermes », écrite en
   toutes lettres dans sa propre réponse, est revenue avec l'index de la rue
   des Voyageurs, sa voisine dans la liste. Quand nom et index divergent, le
   nom fait foi s'il désigne exactement une entrée ; sinon le lieu est ignoré. */
function indexVerifie(lieux, { index, nom }) {
  const cle = unaccentLower(nom).replace(/[^a-z0-9]+/g, ' ').trim();
  const nomDe = (l) => unaccentLower(l.n).replace(/[^a-z0-9]+/g, ' ').trim();
  if (Number.isInteger(index) && lieux[index] && nomDe(lieux[index]) === cle) return index;
  const memes = lieux.map((l, i) => (nomDe(l) === cle ? i : -1)).filter((i) => i >= 0);
  return memes.length === 1 ? memes[0] : -1;
}

/* Rend, pour chaque indice de projet demandé, { lieux: [index valides],
   adresse: bool }, ou null quand le lot n'a pas pu être traité. Le code
   VÉRIFIE la réponse : un index hors de la liste est ignoré, jamais deviné. */
export async function rattacherAuxLieux(commune, lieux, projets, indices) {
  const nLots = Math.max(1, Math.ceil(indices.length / RATTACHEMENT_LOT));
  const taille = Math.ceil(indices.length / nLots);
  const lots = [];
  for (let k = 0; k < indices.length; k += taille) lots.push(indices.slice(k, k + taille));
  const resultat = new Map();
  await Promise.all(lots.map(async (lot) => {
    try {
      const reponses = await rattacherUnLot(commune, lieux, lot.map((i) => ({ k: i, p: projets[i] })));
      for (const r of reponses) {
        if (!lot.includes(r.projet)) continue;
        const valides = [...new Set((r.lieux || []).map((x) => indexVerifie(lieux, x)).filter((x) => x >= 0))]
          .slice(0, RATTACHEMENT_LIEUX_MAX);
        resultat.set(r.projet, { lieux: valides, croisement: !!r.croisement && valides.length === 2, adresse: !!r.adresse_du_projet, situation: String(r.situation || '').slice(0, 200) });
      }
      // Un projet oublié par la réponse est traité comme « aucun lieu »
      for (const i of lot) if (!resultat.has(i)) resultat.set(i, { lieux: [], croisement: false, adresse: false });
    } catch (e) {
      console.warn(`[demo-generate] rattachement aux lieux indisponible pour ${lot.length} projet(s) :: ${e?.message}`);
      for (const i of lot) resultat.set(i, null);
    }
  }));
  return resultat;
}
