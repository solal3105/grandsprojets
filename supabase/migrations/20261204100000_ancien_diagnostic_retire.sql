-- Retrait de l'ancien Diagnostic terrain, appliqué avec la mise en ligne de
-- l'assistant dans l'administration (20261204090000_assistant_diagnostic.sql).
--
-- Ses dossiers de zone restent lisibles, sans plus s'écrire. Les copies de
-- données nationales qu'il rangeait dans diagnostic_layers disparaissent
-- (l'assistant lit ces sources lui-même), comme les lignes qui désignaient un
-- module Open Projets (l'assistant lit ceux de l'espace d'office). Les flux
-- Waze passent désormais par le relais de l'assistant (référence
-- « waze:?feed=&part= »).

-- Les dossiers de zone de l'ancien Diagnostic terrain se lisent, sans plus s'écrire.
drop policy if exists diagnostic_reports_insert_admin on public.diagnostic_reports;
drop policy if exists diagnostic_reports_update_admin on public.diagnostic_reports;
drop policy if exists diagnostic_reports_delete_admin on public.diagnostic_reports;

-- Copies de sources nationales et modules Open Projets : l'assistant les lit lui-même.
delete from public.diagnostic_layers
 where source_type = 'internal'
    or popup->>'source' in ('fub', 'accidents', 'comptages', 'osm-cycleways', 'baac', 'osm', 'education');

-- Flux Waze : la référence ne désigne plus l'ancien relais /api/sources/waze, et
-- la longueur des bouchons n'est plus additionnée (Waze donne celle du bouchon
-- entier, coupé à la limite de la zone : la somme serait fausse).
update public.diagnostic_layers
   set source_ref = 'waze:?' || substring(source_ref from position('?' in source_ref) + 1),
       popup = jsonb_set(popup, '{metrics}', coalesce(
         (select jsonb_agg(m) from jsonb_array_elements(popup->'metrics') m where m->>'field' <> 'longueur_m'), '[]'::jsonb)),
       updated_at = now()
 where source_ref like '/api/sources/waze?%';
