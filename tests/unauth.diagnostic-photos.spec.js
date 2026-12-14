// @ts-check
import { test, expect } from '@playwright/test';
import { creditsDesPhotos, legendeDeLaPhoto, photosDeLaReponse, phraseDeCredit, sousLicence, texteDeLaVignette } from '../admin-src/src/ecrans/diagnostic/lib/photos.js';

/**
 * 0.120 - Diagnostic terrain : les photos d'une rue sous une réponse
 *
 * Le moteur envoie les photos qu'il a trouvées dans Panoramax (événement
 * final, `photos`) ; l'écran (PhotosDeLaRue.vue) les montre d'après ces
 * calculs purs. Rien n'y est décrit : une photo n'est montrée que si elle a
 * de quoi être créditée, et ses adresses ne partent qu'en https.
 */

const image = (id, plus = {}) => ({
  id, date: '2026-08-05', lon: 4.8522, lat: 45.7601, azimut: 163, tour_complet: true, auteur: 'ecartip', fournisseur: 'panoramax.ign.fr',
  licence: 'Licence Ouverte 2.0', licence_url: 'https://alliance.numerique.gouv.fr/licence-ouverte-open-licence/',
  vignette: `https://panoramax.ign.fr/derivates/${id}/thumb.jpg`, image: `https://panoramax.ign.fr/derivates/${id}/sd.jpg`, lien: `https://api.panoramax.xyz/?focus=pic&pic=${id}`, a_m: 1448, pres_de: 'Rue de la Part-Dieu', ...plus,
});
const JEU = { ref: 'photos_1', titre: 'Rue Garibaldi (Lyon)', source: 'Panoramax', images: [
  image('a1'), image('a2', { date: '2026-07-02', pres_de: undefined }),
  image('b1', { date: '2026-03-21', auteur: 'Blueberry', fournisseur: 'panoramax.openstreetmap.fr', licence: 'CC BY-SA 4.0', licence_url: 'https://creativecommons.org/licenses/by-sa/4.0/', tour_complet: undefined }),
] };

test.describe('0.120 - Diagnostic terrain : les photos d\'une rue', () => {

  test('0.120.1 - Une photo est montrée telle que le moteur l\'a gardée : jour écrit, position, auteur, licence, adresses', () => {
    const [jeu] = photosDeLaReponse([JEU]);
    expect(jeu.titre).toBe('Rue Garibaldi (Lyon)');
    expect(jeu.images).toHaveLength(3);
    const [x, , b] = jeu.images;
    expect(x).toMatchObject({ id: 'a1', date: '2026-08-05', jour: '5 août 2026', jourCourt: '5 août 2026', lon: 4.8522, lat: 45.7601, azimut: 163, tourComplet: true, auteur: 'ecartip', fournisseur: 'panoramax.ign.fr', licence: 'Licence Ouverte 2.0', presDe: 'Rue de la Part-Dieu' });
    expect(x.vignette).toBe('https://panoramax.ign.fr/derivates/a1/thumb.jpg');
    expect(x.image).toBe('https://panoramax.ign.fr/derivates/a1/sd.jpg');
    expect(x.lien).toBe('https://api.panoramax.xyz/?focus=pic&pic=a1');
    expect(b.tourComplet).toBe(false);
    // Sous une vignette, le jour s'écrit court pour tenir dans sa largeur
    expect(photosDeLaReponse([{ ...JEU, images: [image('s', { date: '2025-09-17' })] }])[0].images[0]).toMatchObject({ jour: '17 septembre 2025', jourCourt: '17 sept. 2025' });
  });

  test('0.120.2 - Sans image en https, sans position ou sans licence, une photo n\'est pas montrée ; un lien douteux est retiré', () => {
    const jeux = photosDeLaReponse([{ ...JEU, images: [
      image('ok'),
      image('http', { vignette: 'http://panoramax.ign.fr/thumb.jpg' }),
      image('script', { image: 'javascript:alert(1)' }),
      image('donnees', { vignette: 'data:text/html,<script>alert(1)</script>' }),
      image('sans-licence', { licence: '' }),
      image('sans-position', { lon: null }),
      image('lien-douteux', { lien: 'javascript:alert(1)', licence_url: 'javascript:alert(2)' }),
    ] }]);
    expect(jeux[0].images.map((x) => x.id)).toEqual(['ok', 'lien-douteux']);
    expect(jeux[0].images[1].lien).toBe('');
    expect(jeux[0].images[1].licenceUrl).toBe('');
    // Un jeu sans photo montrable, une réponse sans photos, une valeur inattendue : rien à montrer
    expect(photosDeLaReponse([{ ...JEU, images: [image('x', { vignette: '' })] }])).toEqual([]);
    expect(photosDeLaReponse(undefined)).toEqual([]);
    expect(photosDeLaReponse([null, { images: 'non' }])).toEqual([]);
  });

  test('0.120.3 - Le crédit cite chaque auteur une fois, avec la licence de ses photos', () => {
    const [jeu] = photosDeLaReponse([JEU]);
    expect(creditsDesPhotos(jeu.images)).toEqual([
      { nom: 'ecartip', licence: 'Licence Ouverte 2.0', licenceUrl: 'https://alliance.numerique.gouv.fr/licence-ouverte-open-licence/' },
      { nom: 'Blueberry', licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    ]);
    expect(phraseDeCredit(jeu.images)).toBe('Photos partagées dans Panoramax par ecartip (Licence Ouverte 2.0) et Blueberry (CC BY-SA 4.0).');
    // Sans nom d'auteur, c'est l'instance qui publie qui est citée
    const [anonyme] = photosDeLaReponse([{ ...JEU, images: [image('z', { auteur: null })] }]);
    expect(phraseDeCredit(anonyme.images)).toBe('Photos partagées dans Panoramax par panoramax.ign.fr (Licence Ouverte 2.0).');
  });

  test('0.120.4 - La légende d\'une photo agrandie dit quand, par qui, où elle est publiée et sous quelle licence, sans rien décrire', () => {
    const [jeu] = photosDeLaReponse([JEU]);
    expect(legendeDeLaPhoto(jeu.images[0])).toBe('Photo prise le 5 août 2026 par ecartip, près de Rue de la Part-Dieu. Elle est publiée par panoramax.ign.fr sous Licence Ouverte 2.0.');
    expect(legendeDeLaPhoto(jeu.images[2])).toBe('Photo prise le 21 mars 2026 par Blueberry, près de Rue de la Part-Dieu. Elle est publiée par panoramax.openstreetmap.fr sous licence CC BY-SA 4.0.');
    expect(legendeDeLaPhoto(jeu.images[1])).toBe('Photo prise le 2 juillet 2026 par ecartip. Elle est publiée par panoramax.ign.fr sous Licence Ouverte 2.0.');
    expect(sousLicence('ODbL-1.0')).toBe('sous licence ODbL-1.0');
    expect(texteDeLaVignette(jeu.images[0], jeu.titre)).toBe('Photo de Rue Garibaldi (Lyon), près de Rue de la Part-Dieu, prise le 5 août 2026');
  });
});
