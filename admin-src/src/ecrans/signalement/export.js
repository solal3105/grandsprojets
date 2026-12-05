import { libelleCategorie, libelleStatut } from './referentiel.js'
import { csvCell } from '@/lib/securite.js'

/* L'export tableur d'une file, volontairement SANS courriel ni empreinte de
 * connexion : il circule (services techniques, prestataires), les données
 * personnelles n'y ont pas leur place. Chaque cellule passe par
 * csvCell : un texte d'habitant n'y devient jamais une formule. */

export const EXPORT_MAX = 1000

/** Écrit le fichier et le propose au téléchargement ; rend le nombre de lignes écrites. */
export function telechargerTableur(lignes, ref, ville) {
  const cellule = csvCell
  const texte = [
    ['reference', 'categorie', 'statut', 'description', 'adresse', 'lat', 'lng', 'publie', 'cree_le', 'clos_le'].join(';'),
    ...lignes.map((r) => [
      cellule(r.reference),
      cellule(libelleCategorie(ref, r.category_key)),
      cellule(libelleStatut(ref, r.statut_key)),
      cellule(r.description),
      cellule(r.adresse),
      cellule(r.lat),
      cellule(r.lng),
      cellule(r.published ? 'oui' : 'non'),
      cellule(r.created_at ? r.created_at.slice(0, 10) : ''),
      cellule(r.closed_at ? r.closed_at.slice(0, 10) : ''),
    ].join(';')),
  ].join('\r\n')
  // Le BOM : sans lui, Excel en français lit mal l'UTF-8
  const blob = new Blob(['﻿' + texte], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `signalements-${ville}-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
  return lignes.length
}
