// @ts-check
import { test, expect } from '@playwright/test';
import { avisDeLaCommune, fetchBoamp, prefixeSirenCommune } from '../netlify/functions/lib/demo/annonces.mjs';
import { arbitrerMarches } from '../netlify/functions/lib/demo/analyse.mjs';
import { DEMO_MODEL, modeleQuiRaisonne, openAIStructured } from '../netlify/functions/lib/demo/openai.mjs';
import { repertoireDe } from '../netlify/functions/lib/demo/repertoire.mjs';
import { inspectMairieSite } from '../netlify/functions/lib/demo/site-mairie.mjs';
import { retirerLesLiens } from '../netlify/functions/lib/redaction.mjs';

/**
 * 0.117 - Démo : les sources que la recherche à la main trouvait et que le
 * générateur manquait.
 *
 * Neuville-sur-Saône, 14/12/2026 : le générateur a sorti 3 projets, la
 * recherche à la main 14. Les marchés de la Ville elle-même ne nomment
 * presque jamais la commune dans leur objet (« Construction cuisine centrale
 * et salle de restauration ») ; ils se trouvent par l'acheteur, reconnu à son
 * SIRET. Et le site de la mairie servait aux robots une page « Verification »
 * sans aucun lien : 0 page lue, annoncée comme un site « épuisé ».
 *
 * Aucun appel au réseau : le BOAMP et le site sont simulés.
 */

/** Un avis du BOAMP tel que le rend l'API, avec son avis complet. */
const avis = (idweb, objet, acheteur, siret = '') => ({
  idweb, objet, nomacheteur: acheteur, dateparution: '2026-02-20', url_avis: `https://www.boamp.fr/pages/avis/?q=idweb:${idweb}`,
  nature_libelle: 'Avis de marché', descripteur_libelle: [], type_marche: ['TRAVAUX'],
  donnees: JSON.stringify({ acheteur: { nom: acheteur, identifiant: siret ? { siret } : {} } }),
});

/** Remplace fetch le temps d'un essai, et rend ce qu'on lui a demandé. */
async function avecFetch(repondre, essai) {
  const vrai = globalThis.fetch;
  const demandes = [];
  globalThis.fetch = async (entree) => {
    const url = new URL(String(entree));
    demandes.push(url);
    // Une réponse fabriquée n'a pas d'adresse : le lecteur revalide celle d'arrivée
    const reponse = repondre(url);
    Object.defineProperty(reponse, 'url', { value: url.toString() });
    return reponse;
  };
  try { return await essai(demandes); } finally { globalThis.fetch = vrai; }
}

const json = (corps) => new Response(JSON.stringify(corps), { headers: { 'content-type': 'application/json' } });
const html = (corps) => new Response(corps, { headers: { 'content-type': 'text/html; charset=utf-8' } });

test.describe('0.117 - Démo : marchés de la commune et site illisible', () => {
  test('0.117.1 - le SIREN d\'une commune se lit dans son code INSEE', () => {
    expect(prefixeSirenCommune('69143')).toBe('21690143'); // Neuville-sur-Saône, 216901439
    expect(prefixeSirenCommune('2A004')).toBe('21200004'); // Ajaccio, 212000046
    expect(prefixeSirenCommune('97411')).toBe('21974011'); // Saint-Denis de La Réunion, 219740115
    expect(prefixeSirenCommune('38138')).toBe('21380138');
    expect(prefixeSirenCommune('abc')).toBeNull();
  });

  test('0.117.2 - un avis est de la commune quand il porte son SIRET, où qu\'il soit écrit', () => {
    expect(avisDeLaCommune(avis('1', 'x', 'Ville de Neuville-sur-Saône', '21690143900010').donnees, '21690143')).toBe(true);
    expect(avisDeLaCommune({ profond: { siret: '21690143900010' } }, '21690143')).toBe(true);
    // L'agglomération qui porte le nom de la ville n'est pas la ville
    expect(avisDeLaCommune(avis('2', 'x', 'Golfe du Morbihan Vannes agglomération', '20006723700012').donnees, '21560260')).toBe(false);
    // Sans SIRET, rien ne prouve que l'acheteur est la commune
    expect(avisDeLaCommune(avis('3', 'x', 'Commune de Neuville-sur-Saône').donnees, '21690143')).toBe(false);
  });

  test('0.117.3 - les marchés se cherchent par l\'objet ET par l\'acheteur, celui-ci reconnu à son SIRET', async () => {
    const parObjet = [avis('25-1', 'NEUVILLE-SUR-SAÔNE : rénovation du pont', 'Métropole de Lyon', '20004697700019')];
    const parAcheteur = [
      avis('24-2', 'Construction cuisine centrale et salle de restauration', 'Ville de Neuville-sur-Saône', '21690143900010'),
      avis('24-3', 'Réfection d\'un gymnase', 'Commune de Neuville-sur-Saône'),
      avis('24-4', 'Aménagement d\'une zone d\'activités', 'Neuville-sur-Saône Développement', '51234567800011'),
      parObjet[0],
    ];
    const lignes = await avecFetch(
      (url) => json({ results: /search\(nomacheteur/.test(url.searchParams.get('where') || '') ? parAcheteur : parObjet }),
      async (demandes) => {
        const r = await fetchBoamp('Neuville-sur-Saône', '69', null, '69143');
        expect(demandes.map((u) => u.searchParams.get('where')).join(' | ')).toContain('search(nomacheteur, "Neuville-sur-Saône")');
        return r;
      },
    );
    expect(lignes.map((l) => l.title).sort()).toEqual([
      'Construction cuisine centrale et salle de restauration',
      'NEUVILLE-SUR-SAÔNE : rénovation du pont',
    ]);
  });

  test('0.117.11 - un avis sans SIRET (format européen) est de la commune quand son acheteur porte le nom signé de son SIRET ailleurs', async () => {
    // Villefranche-sur-Saône, 15/12/2026 : le résultat du marché du groupe scolaire de la ZAC Belleroche n'a pas de SIRET
    const sansSiret = (idweb, objet, acheteur) => ({ ...avis(idweb, objet, acheteur), donnees: JSON.stringify({ 'cbc:CompanyID': { '#text': '17097' } }) });
    const parAcheteur = [
      avis('26-1', 'Parvis du marché couvert', 'Ville de Villefranche-sur-Saône', '21690264300016'),
      sansSiret('26-42254', 'Marché global de performance pour la construction d\'un groupe scolaire dans la future ZAC du quartier Belleroche', 'Ville de Villefranche-sur-Saône'),
      sansSiret('26-3', 'Réhabilitation du siège', 'Villefranche-sur-Saône Habitat'),
    ];
    const lignes = await avecFetch(
      (url) => json({ results: /search\(nomacheteur/.test(url.searchParams.get('where') || '') ? parAcheteur : [] }),
      () => fetchBoamp('Villefranche-sur-Saône', '69', null, '69264'),
    );
    expect(lignes.map((l) => l.title).sort()).toEqual([
      'Marché global de performance pour la construction d\'un groupe scolaire dans la future ZAC du quartier Belleroche',
      'Parvis du marché couvert',
    ]);
  });

  test('0.117.12 - un avis jugé notable ou structurant garde sa place quand la commune documente déjà beaucoup de projets', () => {
    const propres = Array.from({ length: 14 }, (_, i) => ({ title: `Projet ${i}`, origine: 'site', selection: { ampleur: 'modeste' } }));
    const ecole = { title: 'Groupe scolaire de la ZAC Belleroche', origine: 'marche', selection: { ampleur: 'structurante' } };
    const foyer = { title: 'Réhabilitation du foyer', origine: 'marche', selection: { ampleur: 'modeste' } };
    const { retenus, ecartes } = arbitrerMarches([...propres, ecole, foyer], 12);
    expect(retenus).toContain(ecole);
    expect(ecartes).toEqual([foyer]);
  });

  test('0.117.13 - un modèle qui raisonne ne reçoit pas de température', () => {
    // Le placement des projets passe à gpt-5.4-mini (banc du 15/12/2026), qui refuse ce réglage
    expect(['gpt-5.4-mini', 'gpt-5.4-nano', 'o3'].every(modeleQuiRaisonne)).toBe(true);
    expect(['gpt-4o', 'gpt-4.1', 'gpt-4o-mini'].some(modeleQuiRaisonne)).toBe(false);
  });

  test('0.117.14 - un appel écrit son effort de raisonnement et lui laisse sa place, sans quoi la réponse est coupée', async () => {
    const corps = [];
    const vrai = globalThis.fetch;
    globalThis.fetch = async (_, init) => { corps.push(JSON.parse(init.body)); return json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: '{"best_index":1}' }] }] }); };
    try {
      expect(await openAIStructured([], 'logo_commune', {}, 80)).toEqual({ best_index: 1 });
    } finally { globalThis.fetch = vrai; }
    expect(corps[0]).toMatchObject({ model: DEMO_MODEL, reasoning: { effort: 'low' } });
    // Le plus long raisonnement relevé à l'essai du 28/12/2026 prenait 848 jetons
    expect(corps[0].max_output_tokens).toBeGreaterThan(80 + 848);
    expect(corps[0].temperature).toBeUndefined();
  });

  /* Carte de Voiron, 28/12/2026 : « le bâtiment: isolation », « réduite; des
     bandes ». Le nettoyage des liens retirait l'espace que le modèle avait
     bien écrite. */
  test('0.117.15 - le retrait des liens garde l\'espace française devant les signes doubles', () => {
    expect(retirerLesLiens('Le confort du bâtiment : isolation, toiture ; ventilation. Et après ?'))
      .toBe('Le confort du bâtiment\u00a0: isolation, toiture\u00a0; ventilation. Et après\u00a0?');
    // Ce que laisse un lien retiré : rien devant un point ou une virgule
    expect(retirerLesLiens('La page [du projet](https://a.fr/x) , puis https://a.fr/y . Fin')).toBe('La page du projet, puis. Fin');
    // Ni une heure, ni l'alignement d'un tableau
    expect(retirerLesLiens('Dès 18:30.\n\n| Lot | Prix |\n| :--- | :---: |')).toBe('Dès 18:30.\n\n| Lot | Prix |\n| :--- | :---: |');
  });

  test('0.117.4 - sans code INSEE, seule la recherche par l\'objet part', async () => {
    await avecFetch(() => json({ results: [] }), async (demandes) => {
      await fetchBoamp('Neuville-sur-Saône', '69', null);
      expect(demandes).toHaveLength(1);
      expect(demandes[0].searchParams.get('where')).toContain('search(objet,');
    });
  });

  test('0.117.5 - un accueil sans aucun lien ni plan du site est un site illisible, pas un site épuisé', async () => {
    const defi = `<!DOCTYPE html><meta charset="UTF-8"><title>Verification</title><link rel="icon" href="/defi.png">
      <style>${'body { margin: 0 } '.repeat(200)}</style>
      <div id="progress"><p id="host">www.mairie.exemple.fr</p><button id="verify">Je ne suis pas un robot</button></div>`;
    const m = await avecFetch(() => html(defi), () => inspectMairieSite('https://www.mairie.exemple.fr/', 'Exemple'));
    expect(m.bloque).toBe(true);
    expect(m.host).toBe('www.mairie.exemple.fr');
    expect(m.candidates).toEqual([]);
    // L'icône du défi n'est pas le logo de la commune
    expect(m.logoUrl).toBeNull();
  });

  test('0.117.6 - un accueil qui mène à ses pages reste lu', async () => {
    const accueil = `<!DOCTYPE html><html><head><title>Mairie d'Exemple</title></head><body><nav><ul>
      <li><a href="/projets">Les projets de la commune</a></li><li><a href="/travaux">Travaux en cours</a></li>
      </ul></nav><main>${'<p>Bienvenue sur le site de la commune.</p>'.repeat(20)}</main></body></html>`;
    const m = await avecFetch(
      (url) => (url.pathname === '/' ? html(accueil) : new Response('', { status: 404 })),
      () => inspectMairieSite('https://www.mairie.exemple.fr/', 'Exemple'),
    );
    expect(m.bloque).toBe(false);
    expect(m.candidates.map((c) => new URL(c.url).pathname).sort()).toEqual(['/projets', '/travaux']);
  });

  /* Le répertoire des lieux de l'IGN, relevé couche par couche sur la
     Géoplateforme. Sur le banc du 14/12/2026, la même commune revenait avec 8,
     93 ou 137 lieux : des couches refusées (429) étaient redemandées aussitôt,
     refusées encore, et le répertoire partait tronqué. */
  const contour = { type: 'Polygon', coordinates: [[[4.8, 45.8], [4.9, 45.8], [4.9, 45.9], [4.8, 45.9], [4.8, 45.8]]] };
  const voie = (cleabs, nom) => ({
    type: 'Feature', properties: { cleabs, nom_voie_ban: nom }, geometry: { type: 'LineString', coordinates: [[4.82, 45.82], [4.83, 45.83]] },
  });
  /** La Géoplateforme simulée : la couche des voies refuse ses `refus` premières demandes. */
  function geoplateforme(refus) {
    const vues = {};
    const repondre = (url) => {
      const couche = url.searchParams.get('TYPENAMES');
      vues[couche] = (vues[couche] || 0) + 1;
      if (couche === 'BDTOPO_V3:commune') return json({ features: [{ type: 'Feature', properties: { nom_officiel: 'Exemple' }, geometry: contour }] });
      if (couche === 'BDTOPO_V3:voie_nommee') {
        if (vues[couche] <= refus) return new Response('Too Many Requests', { status: 429, headers: { 'retry-after': '0.05' } });
        return json({ features: [voie('V1', 'Rue des Vergers'), voie('V2', 'Rue de la Liberté')] });
      }
      return json({ features: [] });
    };
    return { vues, repondre };
  }

  test('0.117.7 - une couche refusée pour excès de demandes est reprise après une pause', async () => {
    const g = geoplateforme(2);
    const rep = await avecFetch(g.repondre, () => repertoireDe('99901'));
    expect(g.vues['BDTOPO_V3:voie_nommee']).toBe(3);
    expect(rep.couchesEnEchec).toBe(0);
    expect(rep.lieux.map((l) => l.n).sort()).toEqual(['Rue de la Liberté', 'Rue des Vergers']);
  });

  test('0.117.8 - une couche qui refuse toujours manque seule, le reste du répertoire sert', async () => {
    const g = geoplateforme(Infinity);
    const rep = await avecFetch(g.repondre, () => repertoireDe('99902'));
    // Quatre essais au plus, pas une boucle sur un service qui refuse
    expect(g.vues['BDTOPO_V3:voie_nommee']).toBe(4);
    expect(rep.couchesEnEchec).toBe(1);
    expect(rep.lieux).toEqual([]);
  });

  /* Le filtre sur le code INSEE n'est pas indexé : 9 à 22 s pour les voies de
     Villefranche-sur-Saône le 15/12/2026, et un tirage sans aucune rue. */
  const voieDe = (cleabs, nom, insee) => ({ ...voie(cleabs, nom), properties: { cleabs, nom_voie_ban: nom, insee_commune: insee } });
  function voiesParLaBoite(boite) {
    const filtres = [];
    const repondre = (url) => {
      const couche = url.searchParams.get('TYPENAMES');
      if (couche === 'BDTOPO_V3:commune') return json({ features: [{ type: 'Feature', properties: { nom_officiel: 'Exemple' }, geometry: contour }] });
      if (couche !== 'BDTOPO_V3:voie_nommee') return json({ features: [] });
      const cql = url.searchParams.get('CQL_FILTER');
      filtres.push(cql);
      return json({ features: cql.startsWith('BBOX') ? boite : [voieDe('V1', 'Rue des Vergers', /'(\d+)'/.exec(cql)[1])] });
    };
    return { filtres, repondre };
  }

  test('0.117.9 - les voies se demandent par la boîte et se trient sur le code de la commune', async () => {
    const g = voiesParLaBoite([voieDe('V1', 'Rue des Vergers', '99903'), voieDe('V9', 'Rue de la Voisine', '99999')]);
    const rep = await avecFetch(g.repondre, () => repertoireDe('99903'));
    expect(g.filtres).toHaveLength(1);
    expect(g.filtres[0]).toMatch(/^BBOX\(/);
    expect(rep.lieux.map((l) => l.n)).toEqual(['Rue des Vergers']);
  });

  test('0.117.10 - une boîte qui déborde le plafond d\'une réponse repasse par le code de la commune', async () => {
    const pleine = Array.from({ length: 5000 }, (_, i) => voieDe(`B${i}`, `Rue ${i}`, '99999'));
    const g = voiesParLaBoite(pleine);
    const rep = await avecFetch(g.repondre, () => repertoireDe('99904'));
    expect(g.filtres).toEqual([expect.stringMatching(/^BBOX\(/), "insee_commune='99904'"]);
    expect(rep.lieux.map((l) => l.n)).toEqual(['Rue des Vergers']);
  });
});
