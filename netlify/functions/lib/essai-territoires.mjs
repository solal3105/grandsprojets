/**
 * netlify/functions/lib/essai-territoires.mjs
 *
 * Les territoires de l'assistant vus par un visiteur de l'essai public : la
 * liste de ceux qu'il couvre, rangés par département, et pour une commune
 * cherchée par son nom, le territoire qui la couvre (la même règle que pour un
 * espace, territoireDeLaCommune). Les noms et les départements viennent de
 * l'annuaire officiel (geo.api.gouv.fr, sans clé).
 */
import { territoireDeLaCommune } from './assistant-diagnostic.mjs';

const ANNUAIRE = 'https://geo.api.gouv.fr';

/** Une lecture de l'annuaire ; lève s'il ne répond pas. */
export async function lireAnnuaire(chemin) {
  const r = await fetch(`${ANNUAIRE}${chemin}`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`annuaire ${r.status}`);
  return r.json();
}

const parNom = (a, b) => a.nom.localeCompare(b.nom, 'fr');

/**
 * Les territoires couverts, rangés par département : [{ code, nom, territoires: [{ ville, nom }] }].
 * Un territoire est rangé dans le département de son intercommunalité (le premier, si elle en
 * chevauche plusieurs), de sa commune, ou dans le sien.
 * @param {{ville: string, nom?: string, epci?: string, commune?: string, departement?: string}[]} territoires
 */
export async function territoiresRanges(territoires, lire = lireAnnuaire) {
  const seules = territoires.filter((t) => t.commune && !t.epci && !t.departement);
  const [departements, epcis, communes] = await Promise.all([
    lire('/departements?fields=nom,code'),
    territoires.some((t) => t.epci) ? lire('/epcis?fields=code,nom,codesDepartements') : [],
    Promise.all(seules.map((t) => lire(`/communes/${encodeURIComponent(t.commune)}?fields=nom,codeDepartement`).catch(() => null))),
  ]);
  const epci = new Map(epcis.map((e) => [e.code, e]));
  const commune = new Map(seules.map((t, i) => [t.commune, communes[i]]));
  const nomDuDepartement = new Map(departements.map((d) => [d.code, d.nom]));
  const groupes = new Map();
  for (const t of territoires) {
    const e = t.epci && epci.get(t.epci), c = commune.get(t.commune);
    const code = t.departement || e?.codesDepartements?.[0] || c?.codeDepartement;
    const nom = t.nom || e?.nom || c?.nom || nomDuDepartement.get(t.departement);
    if (!code || !nom) continue;
    if (!groupes.has(code)) groupes.set(code, { code, nom: nomDuDepartement.get(code) || code, territoires: [] });
    groupes.get(code).territoires.push({ ville: t.ville, nom });
  }
  return [...groupes.values()].map((g) => ({ ...g, territoires: g.territoires.sort(parNom) })).sort(parNom);
}

/**
 * Les communes dont le nom commence par `nom`, les plus peuplées d'abord, chacune avec le territoire
 * qui la couvre (null si aucun) : [{ code, nom, departement, territoire: { ville, nom } | null }].
 */
export async function communesCouvertes(nom, territoires, lire = lireAnnuaire) {
  const q = new URLSearchParams({ nom, fields: 'nom,code,codeEpci,codeDepartement,departement', boost: 'population', limit: '6' });
  const communes = await lire(`/communes?${q}`);
  return communes.map((c) => {
    const t = territoireDeLaCommune(c, territoires);
    return { code: c.code, nom: c.nom, departement: c.departement?.nom || c.codeDepartement || null, territoire: t ? { ville: t.ville, nom: t.nom || null } : null };
  });
}
