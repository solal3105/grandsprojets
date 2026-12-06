/* ============================================================================
   LA FILE DES PDF

   pdf.js est chargé une fois, et les PDF sont lus l'un après l'autre, pour
   leur texte comme pour leurs images.
   ============================================================================ */

/* pdf.js est chargé une fois, et les PDF sont lus l'un après l'autre. Lancées
   ensemble, les premières lectures chargeaient chacune pdf.js, et l'une
   d'elles finissait par un rejet que rien ne rattrapait (« Invalid PDF
   structure »), ce qui faisait tomber tout le processus : mesure sur le Vallon
   de Saint-Genis-Laval, six PDF de 2 à 4 Mo. En série, la mémoire reste aussi
   bornée à un document à la fois. */
let _pdfjs = null;
let _filePdf = Promise.resolve();
export const pdfjs = () => (_pdfjs ||= import('unpdf').then(async (m) => { await m.getResolvedPDFJS(); return m; }));
/* Un travail sur un PDF, à son tour dans la file : il commence quand le
   précédent est fini, qu'il ait réussi ou non. */
export function enFilePdf(travail) {
  const tour = _filePdf.then(travail);
  _filePdf = tour.catch(() => null);
  return tour;
}
export function lireLeTexteDuPdf(url, octets) {
  return enFilePdf(async () => {
    try {
      const { extractText, getDocumentProxy } = await pdfjs();
      const pdf = await getDocumentProxy(octets);
      const { text } = await extractText(pdf, { mergePages: true });
      let publiee = '';
      try {
        const meta = await pdf.getMetadata();
        const c = /^D:(\d{4})(\d{2})(\d{2})/.exec(meta?.info?.CreationDate || '');
        if (c) publiee = `${c[1]}-${c[2]}-${c[3]}`;
      } catch { /* pas de métadonnées */ }
      try { await pdf.destroy(); } catch { /* déjà libéré */ }
      const texte = String(text || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      return texte ? { texte, publiee, titre: '', pdfs: [] } : null;
    } catch (e) {
      console.warn(`[demo-generate] PDF illisible : ${url} :: ${e?.message}`);
      return null;
    }
  });
}
