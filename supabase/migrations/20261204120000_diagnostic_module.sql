-- Diagnostic terrain devient un module de l'espace, allumé dans la page Modules
-- de l'administration comme la carte, le signalement et les travaux. Le relais
-- de l'assistant (netlify/functions/assistant-diagnostic.mjs) ne répond plus
-- qu'aux espaces où il est allumé.
--
-- Les espaces qui s'en servent déjà le gardent : ceux qui ont posé une question
-- à l'assistant, déposé des données pour lui, ou ouvert un dossier dans
-- l'ancien outil. Il prend la dernière place de leurs modules.

insert into public.city_modules (ville, module_key, label, icon_class, sort_order, enabled, config)
select u.ville, 'diagnostic', 'Diagnostic terrain', 'fa-solid fa-magnifying-glass-chart',
       coalesce((select max(m.sort_order) + 1 from public.city_modules m where m.ville = u.ville), 0),
       true, '{}'::jsonb
from (
  select ville from public.diagnostic_questions
  union select ville from public.diagnostic_layers
  union select ville from public.diagnostic_reports
) u
where exists (select 1 from public.city_branding b where b.ville = u.ville)
on conflict (ville, module_key) do nothing;
