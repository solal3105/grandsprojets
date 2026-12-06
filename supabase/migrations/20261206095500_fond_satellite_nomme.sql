-- La photo de Mapbox s'appelle « Satellite » dans le menu des fonds : « 2025 »,
-- repris de l'ancienne photo d'Esri pour s'aligner sur 1960 et 1980, laissait
-- croire à une photo datée (demande de Solal, 06/12/2026).
update public.basemaps_v2 set label = 'Satellite' where name = 'mapbox-satellite';
