-- Essais de la lecture des projets non publiés et de leurs documents
-- (migration 20261224030000).
--
-- À rejouer après toute modification des règles de lecture de
-- contribution_uploads ou de consultation_dossiers. Base locale jetable,
-- jamais le projet Supabase.
--
--   createdb essai_projets
--   psql -v ON_ERROR_STOP=1 -d essai_projets \
--     -f supabase/tests/socle-local.sql \
--     -f supabase/tests/socle-stockage-local.sql \
--     -f supabase/tests/socle-ecritures-local.sql \
--     -f supabase/tests/socle-fichiers-local.sql \
--     -f supabase/tests/projets-non-publies.sql
--   dropdb essai_projets
--
-- Toutes les lignes doivent afficher OK ; le script s'arrête en erreur sinon.
-- Il part de l'état laissé par les trois migrations de novembre qui règlent ces
-- tables, constate le défaut, applique la migration, puis lit et écrit rôle par
-- rôle : ce que chacun écrivait, il l'écrit toujours.

\ir outils-essais.sql
\ir jeu-profils.sql
\ir ../migrations/20261110130000_stockage_lecture_par_compartiment.sql
\ir ../migrations/20261110140000_ecritures_par_ville.sql
\ir ../migrations/20261110150000_fichiers_par_projet.sql

-- Le calcul de l'adresse d'un projet, tel qu'il est en base (aucune migration
-- du dépôt ne le crée) : la migration le fait passer aux droits du propriétaire.
create extension if not exists unaccent schema public;
alter table public.contribution_uploads
  add column if not exists category_slug text,
  add column if not exists slug text;
create function public.slugify(input text) returns text language plpgsql stable as $$
begin
  return substring(regexp_replace(regexp_replace(lower(unaccent(input)), '[^a-z0-9]+', '-', 'g'), '^-|-$', '', 'g'), 1, 60);
end;
$$;
create function public.trg_contribution_slugs() returns trigger language plpgsql as $$
declare
  base_slug    text;
  exists_count int;
begin
  new.category_slug := slugify(new.category);
  base_slug         := slugify(new.project_name);
  select count(*) into exists_count from contribution_uploads
   where category_slug = new.category_slug and slug = base_slug
     and coalesce(ville, '') = coalesce(new.ville, '') and id <> coalesce(new.id, -1);
  new.slug := case when exists_count > 0 then base_slug || '-' || new.id else base_slug end;
  return new;
end;
$$;
create trigger set_contribution_slugs before insert or update of project_name, category, ville
  on public.contribution_uploads for each row execute function public.trg_contribution_slugs();

\set base 'https://exemple.supabase.co/storage/v1/object/public/uploads/'

-- Les projets : publiés ou non, dans a, dans b, sans espace, et le brouillon
-- d'un compte qui n'appartient plus à l'espace.
insert into public.contribution_uploads (id, project_name, category, ville, created_by, approved, geojson_url) values
  (1, 'Publié de a',               'urbanisme', 'a',  null,   true,  null),
  (2, 'Brouillon de inv_a',        'urbanisme', 'a',  :inv_a, false, :'base' || 'geojson/projects/urbanisme/p2.geojson'),
  (3, 'Brouillon importé de a',    'urbanisme', 'a',  null,   false, :'base' || 'geojson/projects/urbanisme/p3.geojson'),
  (4, 'Brouillon de b',            'urbanisme', 'b',  null,   false, null),
  (5, 'Brouillon de inv_0 dans a', 'urbanisme', 'a',  :inv_0, false, null),
  (6, 'Brouillon sans espace',     'urbanisme', null, null,   false, null),
  (7, 'Publié de b',               'urbanisme', 'b',  null,   true,  null);
select setval(pg_get_serial_sequence('public.contribution_uploads', 'id'), 100);

-- Les documents : d'un projet publié, d'un brouillon de a, d'un brouillon de b,
-- et un ancien document rattaché à aucun projet.
insert into public.consultation_dossiers (id, project_name, category, title, pdf_url, contribution_id) values
  (101, 'Publié de a',            'urbanisme', 'Dossier publié',          :'base' || 'pdfs/projects/urbanisme/p1.pdf',    1),
  (102, 'Brouillon importé de a', 'urbanisme', 'Dossier d''un brouillon', :'base' || 'pdfs/projects/urbanisme/p3.pdf',    3),
  (103, 'Ancien projet',          'urbanisme', 'Ancien dossier',          :'base' || 'pdfs/projects/urbanisme/vieux.pdf', null),
  (104, 'Brouillon de b',         'urbanisme', 'Dossier de b',            :'base' || 'pdfs/projects/urbanisme/p4.pdf',    4);
select setval(pg_get_serial_sequence('public.consultation_dossiers', 'id'), 200);

-- Les tracés des deux brouillons de a : l'un déposé par l'administrateur sur le
-- brouillon de inv_a, l'autre importé sans auteur.
insert into storage.objects (bucket_id, name, owner) values
  ('uploads', 'geojson/projects/urbanisme/p2.geojson', :adm_a),
  ('uploads', 'geojson/projects/urbanisme/p3.geojson', null);

\set projets  '$q$select string_agg(id::text, '' '' order by id) from public.contribution_uploads$q$'
\set dossiers '$q$select string_agg(id::text, '' '' order by id) from public.consultation_dossiers$q$'
\set refus_dossier '''new row violates row-level security policy%"consultation_dossiers"'''

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 1 : avant la migration, le défaut
-- ═════════════════════════════════════════════════════════════════════════════

select zz_check('Avant : sans compte, on lit les projets non publiés de tous les espaces',
  zz_lit('anon', null, :projets), '1 2 3 4 5 6 7');
select zz_check('Avant : et les documents de ces projets',
  zz_lit('anon', null, :dossiers), '101 102 103 104');

\ir ../migrations/20261224030000_projets_non_publies_prives.sql

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 2 : un projet non publié ne se lit que dans son espace
-- ═════════════════════════════════════════════════════════════════════════════

-- Lire les projets.
select zz_check('Projets : sans compte, on ne lit plus que les projets publiés',
  zz_lit('anon', null, :projets), '1 7');
select zz_check('Projets : un brouillon demandé par son numéro ne se lit pas sans compte',
  zz_lit('anon', null, 'select project_name from public.contribution_uploads where id = 3'), '(rien)');
select zz_check('Projets : un compte sans espace lit les publiés et celui qu''il a proposé',
  zz_lit('authenticated', :inv_0, :projets), '1 5 7');
select zz_check('Projets : un contributeur de a lit tous ceux de a, comme dans l''administration',
  zz_lit('authenticated', :inv_a, :projets), '1 2 3 5 7');
select zz_check('Projets : un contributeur de a et b lit ceux des deux',
  zz_lit('authenticated', :inv_ab, :projets), '1 2 3 4 5 7');
select zz_check('Projets : l''administrateur de a lit ceux de a, pas les brouillons de b',
  zz_lit('authenticated', :adm_a, :projets), '1 2 3 5 7');
select zz_check('Projets : l''administrateur de b lit ceux de b',
  zz_lit('authenticated', :adm_b, :projets), '1 4 7');
select zz_check('Projets : un administrateur sans ville ne lit que les publiés',
  zz_lit('authenticated', :adm_0, :projets), '1 7');
select zz_check('Projets : un super administrateur lit tout, brouillon sans espace compris',
  zz_lit('authenticated', :glob, :projets), '1 2 3 4 5 6 7');
select zz_check('Projets : la clé de service lit tout',
  zz_lit('service_role', null, :projets), '1 2 3 4 5 6 7');

-- Lire les documents : ceux d'un projet suivent la lecture de ce projet.
select zz_check('Documents : sans compte, ceux des projets publiés et les anciens sans projet',
  zz_lit('anon', null, :dossiers), '101 103');
select zz_check('Documents : l''administrateur de a lit aussi celui du brouillon de a',
  zz_lit('authenticated', :adm_a, :dossiers), '101 102 103');
select zz_check('Documents : l''administrateur de b, celui du brouillon de b',
  zz_lit('authenticated', :adm_b, :dossiers), '101 103 104');
select zz_check('Documents : un super administrateur les lit tous',
  zz_lit('authenticated', :glob, :dossiers), '101 102 103 104');

-- Écrire : rien ne change pour qui écrivait.
select zz_check('Proposer : un contributeur de a propose un projet et le relit aussitôt, comme l''API',
  zz_lit('authenticated', :inv_a, $$insert into public.contribution_uploads (project_name, category, ville, approved) values ('Nouveau', 'urbanisme', 'a', false) returning id::text$$), '101');
select zz_check('Modifier : l''auteur modifie son brouillon',
  zz_as('authenticated', :inv_a, $$update public.contribution_uploads set description = 'Revu' where id = 2$$), 'ok 1');
select zz_check('Publier : l''administrateur de a publie le brouillon importé',
  zz_as('authenticated', :adm_a, 'update public.contribution_uploads set approved = true where id = 3'), 'ok 1');
update public.contribution_uploads set approved = false where id = 3;
select zz_check('Publier : pas l''administrateur de b',
  zz_as('authenticated', :adm_b, 'update public.contribution_uploads set approved = true where id = 3'), 'ok 0');
select zz_check('Documents : l''administrateur de a en ajoute un au brouillon importé',
  zz_as('authenticated', :adm_a, $$insert into public.consultation_dossiers (project_name, category, title, pdf_url, contribution_id) values ('Brouillon importé de a', 'urbanisme', 'Avis', 'https://exemple.org/avis.pdf', 3)$$), 'ok 1');
select zz_check('Documents : l''auteur en ajoute un à son brouillon',
  zz_as('authenticated', :inv_a, $$insert into public.consultation_dossiers (project_name, category, title, pdf_url, contribution_id) values ('Brouillon de inv_a', 'urbanisme', 'Plan', 'https://exemple.org/plan.pdf', 2)$$), 'ok 1');
select zz_check('Documents : pas l''administrateur de b',
  zz_as('authenticated', :adm_b, $$insert into public.consultation_dossiers (project_name, category, title, pdf_url, contribution_id) values ('Brouillon importé de a', 'urbanisme', 'Intrus', 'https://exemple.org/intrus.pdf', 3)$$), :refus_dossier);
select zz_check('Fichiers : l''auteur retire le tracé qu''un administrateur a déposé sur son brouillon',
  zz_as('authenticated', :inv_a, $$delete from storage.objects where bucket_id = 'uploads' and name = 'geojson/projects/urbanisme/p2.geojson'$$), 'ok 1');
select zz_check('Fichiers : l''administrateur de b ne retire pas le tracé du brouillon de a',
  zz_as('authenticated', :adm_b, $$delete from storage.objects where bucket_id = 'uploads' and name = 'geojson/projects/urbanisme/p3.geojson'$$), 'ok 0');
select zz_check('Fichiers : l''administrateur de a le retire',
  zz_as('authenticated', :adm_a, $$delete from storage.objects where bucket_id = 'uploads' and name = 'geojson/projects/urbanisme/p3.geojson'$$), 'ok 1');
-- L'adresse d'un projet se calcule sur tous ceux de son espace, même pour un
-- auteur qui n'en est plus membre et ne lit plus les brouillons des autres.
select zz_check('Adresse : l''auteur qui a quitté l''espace renomme son brouillon comme un autre',
  zz_as('authenticated', :inv_0, $$update public.contribution_uploads set project_name = 'Brouillon importé de a' where id = 5$$), 'ok 1');
select zz_check('Adresse : son brouillon ne prend pas l''adresse de l''autre',
  (select string_agg(id || '=' || category_slug || '/' || slug, ' ' order by id) from public.contribution_uploads where id in (3, 5)),
  '3=urbanisme/brouillon-importe-de-a 5=urbanisme/brouillon-importe-de-a-5');

select zz_check('Supprimer : l''administrateur de b ne supprime pas le brouillon importé de a',
  zz_as('authenticated', :adm_b, 'delete from public.contribution_uploads where id = 3'), 'ok 0');
select zz_check('Supprimer : l''administrateur de a le supprime',
  zz_as('authenticated', :adm_a, 'delete from public.contribution_uploads where id = 3'), 'ok 1');
select zz_check('Supprimer : ses documents partent avec lui',
  (select count(*)::text from public.consultation_dossiers where contribution_id = 3), '0');

-- Rejouée : mêmes règles, mêmes lectures.
\ir ../migrations/20261224030000_projets_non_publies_prives.sql
select zz_check('Rejouée : les mêmes règles de lecture, et les mêmes lectures',
  (select string_agg(tablename || '.' || policyname, ' ' order by tablename, policyname)
     from pg_policies
    where schemaname = 'public' and cmd = 'SELECT'
      and tablename in ('contribution_uploads', 'consultation_dossiers'))
    || ' / ' || zz_lit('anon', null, :projets),
  'consultation_dossiers.consultation_dossiers_select contribution_uploads.contribution_uploads_espace contribution_uploads.contribution_uploads_publies / 1 7');

\ir resultat-essais.sql
