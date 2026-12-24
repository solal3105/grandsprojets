-- Essais des écritures de city_modules : les modules d'un espace se règlent
-- par un super administrateur, les réglages propres à chacun par les
-- administrateurs de l'espace (migration 20261224030200).
--
-- À rejouer après toute modification des règles d'écriture de city_modules
-- ou de sa garde. Base locale jetable, jamais le projet Supabase.
--
--   createdb essai_modules
--   psql -v ON_ERROR_STOP=1 -d essai_modules \
--     -f supabase/tests/socle-local.sql \
--     -f supabase/tests/socle-stockage-local.sql \
--     -f supabase/tests/socle-ecritures-local.sql \
--     -f supabase/tests/modules-super-admin.sql
--   dropdb essai_modules
--
-- Toutes les lignes doivent afficher OK ; le script s'arrête en erreur sinon.

\ir outils-essais.sql
\ir jeu-profils.sql
\ir ../migrations/20261110140000_ecritures_par_ville.sql

-- Les colonnes que la garde regarde, absentes du socle des écritures.
alter table public.city_modules
  add column if not exists icon_class text,
  add column if not exists sort_order integer not null default 0,
  add column if not exists updated_at timestamptz not null default now();

\set remettre 'delete from public.city_modules; insert into public.city_modules (ville, module_key, label, icon_class, sort_order, enabled, config) values (''a'', ''carte'', ''Carte'', ''fa-solid fa-map'', 0, true, ''{}''), (''a'', ''travaux'', ''Travaux'', ''fa-solid fa-helmet-safety'', 5, true, ''{"source_type":"city_travaux"}''), (''a'', ''diagnostic'', ''Diagnostic terrain'', ''fa-solid fa-magnifying-glass-chart'', 9, false, ''{}''), (''b'', ''carte'', ''Carte'', ''fa-solid fa-map'', 0, true, ''{}'')'
:remettre;

\set allumer_diag  '$q$update public.city_modules set enabled = true where ville = ''a'' and module_key = ''diagnostic''$q$'
\set ajouter_allume '$q$insert into public.city_modules (ville, module_key, label, enabled) values (''a'', ''participer'', ''Signalement'', true)$q$'
\set changer_cle   '$q$update public.city_modules set module_key = ''participer'' where ville = ''a'' and module_key = ''travaux''$q$'
\set retirer_carte '$q$delete from public.city_modules where ville = ''a'' and module_key = ''carte''$q$'
\set regler_travaux '$q$update public.city_modules set config = config || ''{"url":"https://exemple.org/t.geojson"}'', updated_at = now() where ville = ''a'' and module_key = ''travaux''$q$'
\set garde '''Seul un super administrateur peut allumer, éteindre, renommer ou déplacer un module'''
\set refus '''new row violates row-level security policy%"city_modules"'''
\set diag_a '(select enabled::text from public.city_modules where ville = ''a'' and module_key = ''diagnostic'')'

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 1 : avant la migration, le défaut
-- ═════════════════════════════════════════════════════════════════════════════

select zz_check('Avant : l''administrateur de a allume par l''API un module que son espace n''a pas pris',
  zz_as('authenticated', :adm_a, :allumer_diag), 'ok 1');
select zz_check('Avant : il ajoute un module allumé',
  zz_as('authenticated', :adm_a, :ajouter_allume), 'ok 1');
:remettre;
select zz_check('Avant : il change la clé d''un module allumé pour en faire un autre',
  zz_as('authenticated', :adm_a, :changer_cle), 'ok 1');
select zz_check('Avant : il retire un module',
  zz_as('authenticated', :adm_a, :retirer_carte), 'ok 1');
:remettre;

\ir ../migrations/20261224030200_modules_par_super_admin.sql

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 2 : les modules par un super administrateur
-- ═════════════════════════════════════════════════════════════════════════════

-- L'administrateur de l'espace garde les réglages, comme ceux de Travaux.
select zz_check('Espace : l''administrateur de a enregistre les réglages de Travaux',
  zz_as('authenticated', :adm_a, :regler_travaux), 'ok 1');
select zz_check('Espace : l''administrateur de b crée Travaux éteint et relit la ligne, comme l''administration',
  zz_lit('authenticated', :adm_b, $$insert into public.city_modules (ville, module_key, label, icon_class, sort_order, enabled, config, updated_at) values ('b', 'travaux', 'Travaux', 'fa-solid fa-helmet-safety', 5, false, '{"source_type":"city_travaux"}', now()) returning module_key || ' ' || enabled$$), 'travaux false');
select zz_check('Espace : réécrire la même valeur n''est pas un changement',
  zz_as('authenticated', :adm_a, $$update public.city_modules set enabled = enabled, label = label, config = config where ville = 'a'$$), 'ok 3');

-- Le reste lui est refusé.
select zz_check('Espace : il n''allume plus un module',
  zz_as('authenticated', :adm_a, :allumer_diag), :garde);
select zz_check('Espace : le module reste éteint', :diag_a, 'false');
select zz_check('Espace : il n''en éteint plus',
  zz_as('authenticated', :adm_a, $$update public.city_modules set enabled = false where ville = 'a' and module_key = 'carte'$$), :garde);
select zz_check('Espace : ni ne le renomme',
  zz_as('authenticated', :adm_a, $$update public.city_modules set label = 'Plan' where ville = 'a' and module_key = 'carte'$$), :garde);
select zz_check('Espace : ni ne change son icône',
  zz_as('authenticated', :adm_a, $$update public.city_modules set icon_class = 'fa-solid fa-star' where ville = 'a' and module_key = 'carte'$$), :garde);
select zz_check('Espace : ni ne le déplace',
  zz_as('authenticated', :adm_a, $$update public.city_modules set sort_order = 1 where ville = 'a' and module_key = 'travaux'$$), :garde);
select zz_check('Espace : ni ne change sa clé',
  zz_as('authenticated', :adm_a, :changer_cle), :garde);
select zz_check('Espace : ni ne le passe dans un autre de ses espaces',
  zz_as('authenticated', :adm_ab, $$update public.city_modules set ville = 'b' where ville = 'a' and module_key = 'diagnostic'$$), :garde);
select zz_check('Espace : il n''ajoute pas un module allumé',
  zz_as('authenticated', :adm_a, :ajouter_allume), :refus);
select zz_check('Espace : ni un module sans état, que la base allumerait',
  zz_as('authenticated', :adm_a, $$insert into public.city_modules (ville, module_key, label) values ('a', 'participer', 'Signalement')$$), :refus);
select zz_check('Espace : il ne retire plus un module',
  zz_as('authenticated', :adm_a, :retirer_carte), 'ok 0');

-- Ce qui ne change pas pour les autres comptes.
select zz_check('Autre espace : l''administrateur de b ne règle pas Travaux de a, comme avant',
  zz_as('authenticated', :adm_b, :regler_travaux), 'ok 0');
select zz_check('Contributeur : il ne règle rien, comme avant',
  zz_as('authenticated', :inv_a, :regler_travaux), 'ok 0');

-- Le super administrateur fait tout.
select zz_check('Super administrateur : il allume un module',
  zz_as('authenticated', :glob, :allumer_diag), 'ok 1');
select zz_check('Super administrateur : le module est allumé', :diag_a, 'true');
select zz_check('Super administrateur : il le renomme, le déplace et change son icône',
  zz_as('authenticated', :glob, $$update public.city_modules set label = 'Diagnostic', sort_order = 2, icon_class = 'fa-solid fa-star' where ville = 'a' and module_key = 'diagnostic'$$), 'ok 1');
select zz_check('Super administrateur : il ajoute un module allumé',
  zz_as('authenticated', :glob, :ajouter_allume), 'ok 1');
select zz_check('Super administrateur : il retire un module',
  zz_as('authenticated', :glob_a, :retirer_carte), 'ok 1');
select zz_check('Clé de service : elle éteint un module, comme avant',
  zz_as('service_role', null, $$update public.city_modules set enabled = false where ville = 'b' and module_key = 'carte'$$), 'ok 1');

-- Rejouée : mêmes règles, une seule garde.
\ir ../migrations/20261224030200_modules_par_super_admin.sql
:remettre;
select zz_check('Rejouée : l''administrateur de a n''allume toujours pas un module',
  zz_as('authenticated', :adm_a, :allumer_diag), :garde);
select zz_check('Rejouée : quatre règles sur la table et une seule garde',
  (select count(*)::text from pg_policies where schemaname = 'public' and tablename = 'city_modules')
    || ' / ' || (select count(*)::text from pg_trigger where tgrelid = 'public.city_modules'::regclass and not tgisinternal),
  '4 / 1');

\ir resultat-essais.sql
