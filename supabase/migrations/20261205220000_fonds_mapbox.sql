-- Les fonds de carte passent sur Mapbox. Un plan est le style Standard de
-- Mapbox, réglé par sa configuration (thème, lumière, noms affichés) : la
-- nouvelle colonne `config` la porte, et changer de plan ne recharge pas la
-- carte. La photo aérienne récente vient de Mapbox (Standard Satellite), à la
-- place de celle d'Esri. Les photos anciennes de l'IGN et le fond Transports
-- restent tels quels.
--
-- À appliquer une fois le code Mapbox en ligne : la carte d'avant ne sait pas
-- lire une adresse « mapbox:// ». Le code en ligne lit les deux états de la
-- base (admin-src/src/lib/carte/fonds-mapbox.js), qui part ensuite.

alter table public.basemaps_v2
  add column config jsonb not null default '{}'::jsonb,
  add constraint basemaps_v2_config_objet check (jsonb_typeof(config) = 'object');

insert into public.basemaps_v2 (name, label, kind, url, style_url, attribution, theme, sort_order, active, is_default, icon, config) values
  ('mapbox-couleur', 'Couleur', 'vector', '', 'mapbox://styles/mapbox/standard', '© Mapbox © OpenStreetMap', 'light', 1, true, true, 'fa-palette',
   '{"theme": "default", "lightPreset": "day", "showPointOfInterestLabels": false, "show3dObjects": false}'),
  ('mapbox-sombre', 'Sombre', 'vector', '', 'mapbox://styles/mapbox/standard', '© Mapbox © OpenStreetMap', 'dark', 2, true, false, 'fa-moon',
   '{"theme": "monochrome", "lightPreset": "night", "showPointOfInterestLabels": false, "show3dObjects": false}'),
  ('mapbox-claire', 'Claire', 'vector', '', 'mapbox://styles/mapbox/standard', '© Mapbox © OpenStreetMap', 'light', 3, true, false, 'fa-sun',
   '{"theme": "monochrome", "lightPreset": "day", "showPointOfInterestLabels": false, "show3dObjects": false}'),
  ('mapbox-nuit', 'Bleu nuit', 'vector', '', 'mapbox://styles/mapbox/standard', '© Mapbox © OpenStreetMap', 'dark', 5, true, false, 'fa-compass',
   '{"theme": "default", "lightPreset": "night", "showPointOfInterestLabels": false, "show3dObjects": false}'),
  ('mapbox-satellite', '2025', 'raster', '', 'mapbox://styles/mapbox/standard-satellite', '© Mapbox © OpenStreetMap', null, 80, true, false, 'fa-satellite',
   '{"showPointOfInterestLabels": false}');

-- Le fond choisi par un espace suit son équivalent (deux noms ne désignaient
-- déjà plus aucun fond : « CartoDB Dark Matter » et « ofm-liberty »)
update public.city_branding set default_basemap = case default_basemap
    when 'ofm-bright' then 'mapbox-couleur'
    when 'ofm-liberty' then 'mapbox-couleur'
    when 'ofm-dark' then 'mapbox-sombre'
    when 'CartoDB Dark Matter' then 'mapbox-sombre'
    when 'ofm-positron' then 'mapbox-claire'
    when 'ofm-fiord' then 'mapbox-nuit'
    when 'Esri World Imagery' then 'mapbox-satellite'
  end
where default_basemap in ('ofm-bright', 'ofm-liberty', 'ofm-dark', 'CartoDB Dark Matter', 'ofm-positron', 'ofm-fiord', 'Esri World Imagery');

delete from public.basemaps_v2
where name in ('ofm-bright', 'ofm-dark', 'ofm-positron', 'ofm-fiord', 'Esri World Imagery');
