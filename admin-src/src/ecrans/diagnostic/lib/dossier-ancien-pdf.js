/**
 * Le PDF d'un dossier de l'ancien Diagnostic terrain, à partir de sa lecture
 * (dossier-ancien.js) : la synthèse et la carte du périmètre, les constats
 * avec leurs chiffres, leurs citations et leur carte, les sources, les
 * limites, puis les textes d'origine cités.
 */
import { ACCENT, ENCRE, GRIS, chargerPdf, figure, nomDuFichier, pages, tableau } from './pdf.js'

const date = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

/** L'image d'une carte avec ses observations, en JPEG, pour le PDF. `src` est l'adresse de l'image déjà chargée par la page. */
export async function imageDeCarte(src, carte) {
  const img = new Image()
  img.src = src
  await img.decode()
  const c = document.createElement('canvas')
  c.width = carte.largeur
  c.height = carte.hauteur
  const g = c.getContext('2d')
  g.drawImage(img, 0, 0, c.width, c.height)
  const r = Math.max(5, c.width / 160)
  g.fillStyle = ENCRE
  g.strokeStyle = '#ffffff'
  g.lineWidth = r / 2.5
  for (const [x, y] of carte.points) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke() }
  return c.toDataURL('image/jpeg', 0.82)
}

function constat(c, image) {
  const blocs = [
    { text: [{ text: `${String(c.numero).padStart(2, '0')}  `, color: ACCENT, bold: true }, { text: c.titre, bold: true }], fontSize: 11.5, margin: [0, 8, 0, 2] },
    ...(c.meta ? [{ text: c.meta, style: 'meta' }] : []),
    ...(c.lecture ? [{ text: c.lecture, margin: [0, 0, 0, 6] }] : []),
  ]
  if (c.mesures.length) blocs.push(tableau(['Indicateur', 'Valeur'], c.mesures.map((m) => [m.note ? `${m.libelle} (${m.note})` : m.libelle, m.valeur]), []))
  for (const x of c.cas) blocs.push({ text: [{ text: `${x.titre}. `, bold: true }, x.detail], fontSize: 9.5, margin: [0, 0, 0, 4] })
  for (const q of c.citations) blocs.push({ text: [{ text: `« ${q.texte} »`, italics: true }, { text: [q.source, q.id].filter(Boolean).length ? `  ${[q.source, q.id].filter(Boolean).join(' · ')}` : '', color: GRIS, fontSize: 8.5 }], margin: [10, 0, 0, 5] })
  if (c.piste) blocs.push({ text: [{ text: 'Piste proposée : ', bold: true }, c.piste], margin: [0, 2, 0, 4] })
  if (c.limite) blocs.push({ text: [{ text: 'Limite de lecture : ', bold: true }, c.limite], fontSize: 9.5, color: GRIS, margin: [0, 2, 0, 4] })
  if (c.question) blocs.push({ text: [{ text: 'À vérifier sur le terrain : ', bold: true }, c.question], margin: [0, 2, 0, 4] })
  if (image) blocs.push(figure({ image, titre: `${c.carte.credit}.`, legende: [] }, 330))
  return blocs
}

/** Télécharge le PDF du dossier. `images` : l'image de chaque carte déjà composée (clé : la carte). */
export async function telechargerDossier(lecture, images, { espace }) {
  const pdfMake = await chargerPdf()
  const content = [
    { text: `${espace} · Diagnostic terrain · Dossier constitué le ${date(lecture.date)}${lecture.version > 1 ? `, version ${lecture.version}` : ''}`, style: 'meta' },
    { text: lecture.titre, style: 'titre' },
    ...(lecture.objet ? [{ text: lecture.objet, style: 'objet' }] : []),
  ]
  if (lecture.chiffres.length) content.push({ columns: lecture.chiffres.slice(0, 4).map((k) => ({ width: '*', stack: [{ text: [k.valeur, k.unite ? { text: ` ${k.unite}`, fontSize: 10 } : ''], fontSize: 19, bold: true, color: ACCENT }, { text: k.libelle, fontSize: 9, margin: [0, 2, 0, 0] }] })), columnGap: 14, margin: [0, 2, 0, 14] })
  if (lecture.resume) content.push({ text: 'Ce qu’il faut retenir', style: 'section' }, ...(lecture.resumeCollectivite ? [{ text: 'Synthèse de la collectivité', style: 'meta' }] : []), { text: lecture.resume, margin: [0, 0, 0, 8] })
  if (lecture.essentiel.length) content.push({ ol: lecture.essentiel.map((t) => ({ text: t, margin: [0, 0, 0, 4] })), margin: [0, 0, 0, 8] })
  if (images.get(lecture.carte)) content.push(figure({ image: images.get(lecture.carte), titre: `Le périmètre étudié et les observations disponibles. ${lecture.carte.credit}.`, legende: [] }))
  if (lecture.notes) content.push({ text: 'Les observations de la collectivité', style: 'section' }, { text: lecture.notes })
  for (const p of lecture.parties) {
    content.push({ text: p.titre, style: 'section' })
    if (p.intro) content.push({ text: p.intro, margin: [0, 0, 0, 6] })
    for (const c of p.constats) content.push(...constat(c, images.get(c.carte)))
  }
  for (const t of lecture.tableaux) content.push({ text: t.titre, style: 'section' }, tableau(t.colonnes, t.lignes.map((l) => [l.libelle, l.valeur]), []), ...(t.note ? [{ text: t.note, style: 'legende' }] : []))
  if (lecture.sources.length) content.push({ text: 'Les sources du dossier', style: 'section' }, tableau(['Source', 'Période', 'Dans la zone'], lecture.sources.map((s) => [[s.libelle, s.provenance].filter(Boolean).join(' · '), s.periode || 'Non renseignée', s.contenu]), []))
  content.push({ text: 'Méthode et limites', style: 'section' }, { ul: lecture.limites.map((t) => ({ text: t, margin: [0, 0, 0, 3] })), fontSize: 9.5 })
  const textes = lecture.parties.flatMap((p) => p.constats.flatMap((c) => c.observations)).filter((o, i, t) => o.texte && t.findIndex((x) => x.id === o.id) === i)
  if (textes.length) content.push({ text: 'Annexe : les textes d’origine des constats', style: 'section', pageBreak: 'before' }, ...textes.map((o) => ({ text: [{ text: `${o.id}  `, bold: true }, { text: o.source ? `${o.source} · ` : '', color: GRIS }, o.texte], fontSize: 9, margin: [0, 0, 0, 4] })))
  pdfMake.createPdf(pages({ titre: lecture.titre, content, pied: `Dossier de zone de l’ancien Diagnostic terrain, ${espace}, constitué le ${date(lecture.date)}.` })).download(nomDuFichier(lecture.titre))
}
