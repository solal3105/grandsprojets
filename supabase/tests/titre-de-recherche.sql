-- Essais du titre de recherche des fiches (migration 20261230120000).
--
-- Base locale jetable, jamais le projet Supabase.
--
--   createdb essai_titres
--   psql -v ON_ERROR_STOP=1 -d essai_titres \
--     -f supabase/tests/socle-local.sql \
--     -f supabase/tests/socle-stockage-local.sql \
--     -f supabase/tests/socle-ecritures-local.sql \
--     -f supabase/tests/socle-fichiers-local.sql \
--     -f supabase/tests/titre-de-recherche.sql
--   dropdb essai_titres
--
-- Toutes les lignes doivent afficher OK ; le script s'arrête en erreur sinon.

\ir outils-essais.sql
\ir jeu-profils.sql
\ir ../migrations/20261110130000_stockage_lecture_par_compartiment.sql
\ir ../migrations/20261110140000_ecritures_par_ville.sql
\ir ../migrations/20261110150000_fichiers_par_projet.sql
\ir socle-adresses-local.sql
\ir ../migrations/20261224030000_projets_non_publies_prives.sql
\ir ../migrations/20261227190000_anciennes_adresses_des_fiches.sql
\ir ../migrations/20261230120000_titre_de_recherche.sql

insert into public.contribution_uploads (id, project_name, category, ville, created_by, approved, search_title) values
  (1, 'Rénovation de Place d’Arc', 'urbanisme', 'a', null, true, null),
  (2, 'Ligne C',                   'mobilités', 'a', null, true, 'Ligne C à A : tracé'),
  (3, 'Ligne D',                   'mobilités', 'a', null, true, 'Ligne D à A : tracé');
-- La base écrit slug et category_slug : c'est l'adresse d'avant le titre
select category_slug || '/' || slug as adresse from public.contribution_uploads where id = 1 \gset

select zz_check('L''administrateur de l''espace écrit le titre', zz_as('authenticated', :adm_a, $$update public.contribution_uploads set search_title = 'Place d’Arc à Orléans : travaux' where id = 1$$), 'ok 1');
select zz_check('L''adresse et le nom ne bougent pas', (select category_slug || '/' || slug || ' ' || project_name from public.contribution_uploads where id = 1), :'adresse' || ' Rénovation de Place d’Arc');
select zz_check('Aucune ancienne adresse n''est retenue', (select count(*)::text from public.fiche_anciennes_adresses), '0');
select zz_check('Un visiteur lit le titre', zz_lit('anon', null, 'select search_title from public.contribution_uploads where id = 1'), 'Place d’Arc à Orléans : travaux');
select zz_check('Un visiteur ne l''écrit pas', zz_as('anon', null, $$update public.contribution_uploads set search_title = 'x' where id = 1$$), 'permission denied%');
select zz_check('Un titre vide est refusé', zz_as('authenticated', :adm_a, $$update public.contribution_uploads set search_title = ' ' where id = 1$$), '%contribution_uploads_search_title%');
select zz_check('Corriger la description garde le titre', zz_as('authenticated', :adm_a, $$update public.contribution_uploads set project_name = project_name, description = 'Revue' where id = 1$$) || ' ' || (select search_title from public.contribution_uploads where id = 1), 'ok 1 Place d’Arc%');
select zz_as('authenticated', :adm_a, $$update public.contribution_uploads set project_name = 'Ligne C du tramway' where id = 2$$) \g /dev/null
select zz_check('Renommer le projet efface le titre écrit pour l''ancien nom', (select coalesce(search_title, '(vide)') from public.contribution_uploads where id = 2), '(vide)');
select zz_as('authenticated', :adm_a, $$update public.contribution_uploads set project_name = 'Ligne D du tramway', search_title = 'Ligne D du tramway : tracé' where id = 3$$) \g /dev/null
select zz_check('Renommer avec un nouveau titre garde ce titre', (select search_title from public.contribution_uploads where id = 3), 'Ligne D du tramway : tracé');

\ir ../migrations/20261230120000_titre_de_recherche.sql
select zz_check('Rejouer la migration ne casse rien', (select count(search_title)::text from public.contribution_uploads), '2');

\ir resultat-essais.sql
