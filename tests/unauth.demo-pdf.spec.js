// @ts-check
import { test, expect } from '@playwright/test';
import { passagesDuProjet, pdfLu } from '../netlify/functions/lib/demo/pdf.mjs';

/**
 * 0.118 - Démo : un PDF lu une fois, et l'article sur ses seules pages utiles.
 *
 * Villefranche-sur-Saône, 15/12/2026 : le magazine municipal de 12 Mo était
 * téléchargé et relu en entier pour chaque projet qui le citait (2 min 52 s
 * d'illustrations sur 6 min 14 s), puis envoyé entier au rédacteur de chaque
 * article, 20 000 à 28 000 jetons pour en écrire 500.
 *
 * Aucun appel au réseau : le document est fabriqué ici et servi par un fetch simulé.
 */

/** Un PDF minimal d'une page de texte par entrée de `textes`, avec sa table de renvois. */
function pdfDe(textes) {
  const objets = [];
  const n = textes.length;
  objets.push('<< /Type /Catalog /Pages 2 0 R >>');
  objets.push(`<< /Type /Pages /Kids [${textes.map((_, i) => `${4 + 2 * i} 0 R`).join(' ')}] /Count ${n} >>`);
  objets.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  textes.forEach((t, i) => {
    const flux = `BT /F1 12 Tf 40 700 Td (${t}) Tj ET`;
    objets.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + 2 * i} 0 R >>`);
    objets.push(`<< /Length ${flux.length} >>\nstream\n${flux}\nendstream`);
  });
  let corps = '%PDF-1.4\n';
  const positions = [];
  objets.forEach((o, i) => { positions.push(corps.length); corps += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = corps.length;
  corps += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n${positions.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}`;
  corps += `trailer\n<< /Size ${objets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(corps);
}

test.describe('0.118 - Démo : PDF lu une fois, article sur ses pages utiles', () => {
  test('0.118.1 - un même PDF demandé par plusieurs lecteurs n\'est téléchargé et découpé qu\'une fois', async () => {
    const octets = pdfDe(['Sommaire du magazine', 'Le parking du Marche couvert rouvre en octobre', 'Agenda des concerts']);
    const vrai = globalThis.fetch;
    let telechargements = 0;
    globalThis.fetch = async (entree) => {
      telechargements++;
      const reponse = new Response(octets, { headers: { 'content-type': 'application/pdf' } });
      Object.defineProperty(reponse, 'url', { value: String(entree) });
      return reponse;
    };
    try {
      const url = 'https://www.ville.exemple.fr/magazine-153.pdf';
      const [a, b, c] = await Promise.all([pdfLu(url), pdfLu(url), pdfLu(url)]);
      expect(telechargements).toBe(1);
      expect(a).toBe(b);
      expect(b).toBe(c);
      expect(a.pages).toHaveLength(3);
      expect(a.pages[1]).toContain('parking du Marche couvert');
      expect(a.texte).toContain('Agenda des concerts');
    } finally { globalThis.fetch = vrai; }
  });

  test('0.118.2 - un long document ne garde pour l\'article que les pages qui citent le projet et leurs voisines', () => {
    const pages = Array.from({ length: 12 }, (_, i) => `Page ${i + 1} : rubrique sans rapport avec le projet, agenda et associations.`);
    pages[6] = 'Travaux en ville. Route de Riottier : création d\'une bande cyclable à contre-sens entre la rue Antonin-Lassalle et la gare.';
    const lu = { pages, texte: pages.join('\n') };
    const extrait = passagesDuProjet(lu, ['Création d\'une bande cyclable à contre-sens entre la rue Antonin-Lassalle et la gare']);
    expect(extrait).toContain('[page 6]');
    expect(extrait).toContain('[page 7]');
    expect(extrait).toContain('[page 8]');
    expect(extrait).not.toContain('[page 5]');
    expect(extrait.length).toBeLessThan(lu.texte.length / 2);
  });

  test('0.118.3 - un document court, ou qui ne porte pas la citation, reste entier', () => {
    const court = { pages: ['Une', 'Deux', 'Trois'], texte: 'Une\nDeux\nTrois' };
    expect(passagesDuProjet(court, ['une citation assez longue pour être cherchée dans les pages'])).toBe(court.texte);
    const long = { pages: Array.from({ length: 10 }, (_, i) => `Page ${i + 1}`), texte: 'tout le document' };
    expect(passagesDuProjet(long, ['une citation assez longue pour être cherchée dans les pages'])).toBe(long.texte);
    expect(passagesDuProjet(long, [])).toBe(long.texte);
  });
});
