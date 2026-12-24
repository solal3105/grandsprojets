-- Essais du dépôt d'un projet par un contributeur, borné à ses espaces
-- (migration 20261224030100).
--
-- À rejouer après toute modification des règles de dépôt de
-- contribution_uploads. Base locale jetable, jamais le projet Supabase.
--
--   createdb essai_proposition
--   psql -v ON_ERROR_STOP=1 -d essai_proposition \
--     -f supabase/tests/socle-local.sql \
--     -f supabase/tests/socle-stockage-local.sql \
--     -f supabase/tests/socle-ecritures-local.sql \
--     -f supabase/tests/proposition-par-espace.sql
--   dropdb essai_proposition
--
-- Toutes les lignes doivent afficher OK ; le script s'arrête en erreur sinon.

\ir outils-essais.sql
\ir jeu-profils.sql
\ir ../migrations/20261110140000_ecritures_par_ville.sql

\set dans_a   '$q$insert into public.contribution_uploads (project_name, category, ville, approved) values (''Proposé dans a'', ''urbanisme'', ''a'', false)$q$'
\set dans_b   '$q$insert into public.contribution_uploads (project_name, category, ville, approved) values (''Proposé dans b'', ''urbanisme'', ''b'', false)$q$'
\set sans     '$q$insert into public.contribution_uploads (project_name, category, ville, approved) values (''Proposé sans espace'', ''urbanisme'', null, false)$q$'
\set publie_a '$q$insert into public.contribution_uploads (project_name, category, ville, approved) values (''Publié d''''office'', ''urbanisme'', ''a'', true)$q$'
\set refus '''new row violates row-level security policy%"contribution_uploads"'''
\set vider 'delete from public.contribution_uploads'

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 1 : avant la migration, le défaut
-- ═════════════════════════════════════════════════════════════════════════════

select zz_check('Avant : un contributeur de a dépose un projet dans b',
  zz_as('authenticated', :inv_a, :dans_b), 'ok 1');
select zz_check('Avant : un compte sans espace dépose un projet dans a',
  zz_as('authenticated', :inv_0, :dans_a), 'ok 1');
:vider;

\ir ../migrations/20261224030100_proposition_dans_ses_espaces.sql

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 2 : un contributeur dépose dans ses espaces
-- ═════════════════════════════════════════════════════════════════════════════

select zz_check('Contributeur : celui de a dépose dans a',
  zz_as('authenticated', :inv_a, :dans_a), 'ok 1');
select zz_check('Contributeur : celui de a ne dépose plus dans b',
  zz_as('authenticated', :inv_a, :dans_b), :refus);
select zz_check('Contributeur : celui de a et b dépose dans b',
  zz_as('authenticated', :inv_ab, :dans_b), 'ok 1');
select zz_check('Contributeur : un compte sans espace ne dépose plus nulle part',
  zz_as('authenticated', :inv_0, :dans_a), :refus);
select zz_check('Contributeur : ni un projet sans espace',
  zz_as('authenticated', :inv_a, :sans), :refus);
select zz_check('Contributeur : il ne publie toujours pas lui-même',
  zz_as('authenticated', :inv_a, :publie_a), :refus);
select zz_check('Contributeur : ni au nom d''un autre compte',
  zz_as('authenticated', :inv_a, format($$insert into public.contribution_uploads (project_name, category, ville, approved, created_by) values ('Prêté', 'urbanisme', 'a', false, %L)$$, :inv_ab)), :refus);

select zz_check('Administrateur : celui de a crée dans a, comme avant',
  zz_as('authenticated', :adm_a, :dans_a), 'ok 1');
select zz_check('Administrateur : pas dans b, comme avant',
  zz_as('authenticated', :adm_a, :dans_b), :refus);
select zz_check('Administrateur : un super administrateur crée partout, sans espace compris',
  zz_as('authenticated', :glob, :sans), 'ok 1');
select zz_check('Clé de service : elle dépose comme avant',
  zz_as('service_role', null, :sans), 'ok 1');

-- Rejouée : même règle.
\ir ../migrations/20261224030100_proposition_dans_ses_espaces.sql
select zz_check('Rejouée : un contributeur de a ne dépose toujours pas dans b',
  zz_as('authenticated', :inv_a, :dans_b), :refus);
select zz_check('Rejouée : ni sa règle ni celles des administrateurs n''ont changé de nombre',
  (select count(*)::text from pg_policies where schemaname = 'public' and tablename = 'contribution_uploads' and cmd = 'INSERT'), '2');

\ir resultat-essais.sql
