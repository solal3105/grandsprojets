/* ============================================================================
   La mairie d'une commune - netlify/lib/mairie.mjs

   L'annuaire de l'administration (service-public.fr, sans clé, ouvert aux
   navigateurs) tient l'adresse de chaque mairie et sa position. Une seule
   lecture et une seule règle pour les deux qui la cherchent : le serveur de
   la démonstration (demo-generate : le site officiel et le cadrage de la
   carte publiée) et l'écran de génération (carte-src, alias `@mairie` : la
   plongée se pose dessus). Lue des deux côtés de la même façon, c'est la même
   mairie : la caméra n'a jamais à se reprendre.

   L'annuaire des communes (geo.api.gouv.fr) situe aussi la mairie, d'après
   une adresse parfois périmée : à Toulouges, il la place boulevard de
   Clairfont, quand la mairie et son site disent avenue Jules-Ferry, à 900 m
   de là (relevé du 06/12/2026). Il ne sert que de repli.

   Aucune dépendance : le fichier tourne sous Node et dans le navigateur.
   ============================================================================ */

const ANNUAIRE = 'https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records';

/** L'adresse qui demande à l'annuaire la fiche de la mairie d'une commune (code INSEE), avec les champs voulus. */
export function adresseDeLaMairie(insee, champs) {
  const url = new URL(ANNUAIRE);
  url.searchParams.set('where', `pivot LIKE "mairie" AND code_insee_commune = "${insee}"`);
  url.searchParams.set('select', champs.join(','));
  url.searchParams.set('limit', '3');
  return url.toString();
}

/* La boîte d'une commune, d'après son contour ou son emprise, élargie de 15 %
   de chaque côté : une mairie posée sur la limite reste dedans. Le serveur la
   prend aussi pour ne garder que les lieux de la commune. */
export function boiteDeLaCommune(geometrie) {
  let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
  const walk = (coords) => {
    if (typeof coords[0] === 'number') {
      minLng = Math.min(minLng, coords[0]); maxLng = Math.max(maxLng, coords[0]);
      minLat = Math.min(minLat, coords[1]); maxLat = Math.max(maxLat, coords[1]);
    } else coords.forEach(walk);
  };
  if (geometrie?.coordinates) walk(geometrie.coordinates);
  if (!Number.isFinite(minLng)) return null;
  const dLng = (maxLng - minLng) * 0.15, dLat = (maxLat - minLat) * 0.15;
  return { minLng: minLng - dLng, minLat: minLat - dLat, maxLng: maxLng + dLng, maxLat: maxLat + dLat };
}

/* La position d'une fiche, lue dans son adresse : le champ `adresse` porte
   les coordonnées, seule position VRAIE de l'hôtel de ville dont on dispose
   sans géocodage. `{ lat, lng, libelle }`, ou `null`. */
export function positionDeLAdresse(fiche) {
  let bloc = fiche?.adresse;
  if (typeof bloc === 'string') { try { bloc = JSON.parse(bloc); } catch { return null; } }
  const a = Array.isArray(bloc) ? bloc[0] : bloc;
  const lat = Number(a?.latitude);
  const lng = Number(a?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng, libelle: [a.numero_voie, a.code_postal, a.nom_commune].filter(Boolean).join(', ') };
}

/* L'annuaire se trompe parfois de coordonnées. Mesuré sur Gex (01173) : le
   libellé « 77 rue de l'Horloge, 01170, Gex » et la position de la mairie de
   Vénissieux, à 300 km de là. Une position hors de la boîte de la commune
   n'est pas celle de sa mairie, quoi qu'affirme la fiche : la première qui
   tombe dedans l'emporte, et sans boîte connue, la première tout court. */
export function positionDeLaMairie(fiches, boite) {
  const dedans = (p) => !boite || (p.lng >= boite.minLng && p.lng <= boite.maxLng && p.lat >= boite.minLat && p.lat <= boite.maxLat);
  return (fiches || []).map(positionDeLAdresse).find((p) => p && dedans(p)) || null;
}
