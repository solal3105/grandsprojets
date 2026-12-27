-- Essais des anciennes adresses des fiches (migration 20261227190000).
--
-- À rejouer après toute modification de set_contribution_slugs, de
-- contribution_ancienne_adresse ou des règles de lecture de
-- contribution_uploads. Base locale jetable, jamais le projet Supabase.
--
--   createdb essai_adresses
--   psql -v ON_ERROR_STOP=1 -d essai_adresses \
--     -f supabase/tests/socle-local.sql \
--     -f supabase/tests/socle-stockage-local.sql \
--     -f supabase/tests/socle-ecritures-local.sql \
--     -f supabase/tests/socle-fichiers-local.sql \
--     -f supabase/tests/anciennes-adresses.sql
--   dropdb essai_adresses
--
-- Toutes les lignes doivent afficher OK ; le script s'arrête en erreur sinon.
-- Il part de l'état laissé par la migration du 24/12/2026, constate les deux
-- défauts, applique la migration, puis renomme, range ailleurs, dépublie et
-- supprime comme le fait l'administration.

\ir outils-essais.sql
\ir jeu-profils.sql
\ir ../migrations/20261110130000_stockage_lecture_par_compartiment.sql
\ir ../migrations/20261110140000_ecritures_par_ville.sql
\ir ../migrations/20261110150000_fichiers_par_projet.sql
\ir socle-adresses-local.sql
\ir ../migrations/20261224030000_projets_non_publies_prives.sql

insert into public.contribution_uploads (id, project_name, category, ville, created_by, approved) values
  (1, 'Tramway T9',         'mobilités', 'a',  null,   true),
  (2, 'Parc de la Feyssine', 'urbanisme', 'a',  :inv_a, true),
  (3, 'Nom secret',         'urbanisme', 'a',  :inv_a, false),
  (4, 'Fiche réécrite',     'urbanisme', 'a',  null,   true),
  (5, 'Place Bellecour',    'urbanisme', 'a',  null,   true),
  (6, 'Place Bellecour',    'mobilités', 'a',  null,   true),
  (7, 'Projet sans espace', 'urbanisme', null, null,   true);
select setval(pg_get_serial_sequence('public.contribution_uploads', 'id'), 100);
-- Une fiche réécrite à la main sous son adresse d'origine, comme 496 en ligne
update public.contribution_uploads set slug = 'nom-d-origine' where id = 4;

-- L'adresse d'un projet, et ce qu'en retient la base
create function public.zz_adresse(p_id bigint) returns text language sql as $$
  select category_slug || '/' || slug from public.contribution_uploads where id = p_id;
$$;
create function public.zz_anciennes(p_id bigint) returns text language plpgsql as $$
begin
  return (select coalesce(string_agg(ville || '/' || category_slug || '/' || slug, ' ' order by ville, category_slug, slug), '(aucune)')
            from public.fiche_anciennes_adresses where contribution_id = p_id);
end;
$$;
-- L'enregistrement du formulaire : il renvoie toujours le nom et la catégorie
\set enregistrer 'update public.contribution_uploads set project_name = project_name, category = category, description = ''Revue'' where id = '

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 1 : avant la migration, les défauts
-- ═════════════════════════════════════════════════════════════════════════════

begin;
select zz_as('authenticated', :adm_a, :'enregistrer' || '4') \g /dev/null
select zz_adresse(4) as avant_enregistrer \gset
select zz_as('authenticated', :adm_a, $$update public.contribution_uploads set project_name = 'Tram T9' where id = 1$$) \g /dev/null
select zz_adresse(1) as avant_renommer \gset
rollback;
select zz_check('Avant : corriger la description d''une fiche réécrite change son adresse', :'avant_enregistrer', 'urbanisme/fiche-reecrite');
select zz_check('Avant : renommer un projet change son adresse, sans rien garder de l''ancienne', :'avant_renommer', 'mobilites/tram-t9');

\ir ../migrations/20261227190000_anciennes_adresses_des_fiches.sql

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 2 : l'ancienne adresse mène au projet
-- ═════════════════════════════════════════════════════════════════════════════

-- Enregistrer sans renommer.
select zz_check('Enregistrer : l''administrateur corrige la description', zz_as('authenticated', :adm_a, :'enregistrer' || '4'), 'ok 1');
select zz_check('Enregistrer : la fiche réécrite garde son adresse', zz_adresse(4), 'urbanisme/nom-d-origine');
select zz_check('Enregistrer : rien n''est retenu', zz_anciennes(4), '(aucune)');

-- Renommer.
select zz_check('Renommer : l''administrateur renomme un projet publié',
  zz_as('authenticated', :adm_a, $$update public.contribution_uploads set project_name = 'Tram T9' where id = 1$$), 'ok 1');
select zz_check('Renommer : l''adresse suit le nom', zz_adresse(1), 'mobilites/tram-t9');
select zz_check('Renommer : la première est retenue', zz_anciennes(1), 'a/mobilites/tramway-t9');
select zz_check('Renommer deux fois : les deux adresses quittées mènent au projet',
  zz_as('authenticated', :adm_a, $$update public.contribution_uploads set project_name = 'Ligne T9' where id = 1$$) || ' ' || zz_anciennes(1),
  'ok 1 a/mobilites/tram-t9 a/mobilites/tramway-t9');
select zz_check('Revenir au premier nom : il retrouve son adresse, sans suffixe',
  zz_as('authenticated', :adm_a, $$update public.contribution_uploads set project_name = 'Tramway T9' where id = 1$$) || ' ' || zz_adresse(1),
  'ok 1 mobilites/tramway-t9');
select zz_check('Renommer : l''auteur, simple contributeur, renomme son projet publié',
  zz_as('authenticated', :inv_a, $$update public.contribution_uploads set project_name = 'Parc Feyssine' where id = 2$$) || ' ' || zz_anciennes(2),
  'ok 1 a/urbanisme/parc-de-la-feyssine');

-- Renommer une catégorie : tous ses projets changent d'adresse.
select zz_check('Catégorie : la renommer déplace ses projets',
  zz_as('authenticated', :adm_a, $$update public.contribution_uploads set category = 'transports' where ville = 'a' and category = 'mobilités'$$), 'ok 2');
select zz_check('Catégorie : l''adresse quittée par chacun est retenue',
  zz_adresse(6) || ' ' || zz_anciennes(6), 'transports/place-bellecour a/mobilites/place-bellecour');

-- Une adresse retenue ne sert pas à un autre projet.
insert into public.contribution_uploads (id, project_name, category, ville, approved) values
  (10, 'Parc de la Feyssine', 'urbanisme', 'a', true),
  (11, 'Parc de la Feyssine', 'urbanisme', 'b', true);
select zz_check('Voisin : un nouveau projet au nom quitté reçoit le suffixe', zz_adresse(10), 'urbanisme/parc-de-la-feyssine-10');
select zz_check('Voisin : dans un autre espace, l''adresse est libre', zz_adresse(11), 'urbanisme/parc-de-la-feyssine');

-- Changer d'espace.
select zz_check('Espace : un super administrateur déplace un projet',
  zz_as('authenticated', :glob, $$update public.contribution_uploads set ville = 'b' where id = 5$$) || ' ' || zz_anciennes(5),
  'ok 1 a/urbanisme/place-bellecour');
select zz_check('Espace : un projet publié sans espace n''a pas de fiche, rien n''est retenu',
  zz_as('authenticated', :glob, $$update public.contribution_uploads set project_name = 'Autre' where id = 7$$) || ' ' || zz_anciennes(7),
  'ok 1 (aucune)');

-- Brouillons : leur premier nom n'a jamais été public.
select zz_check('Brouillon : l''auteur le renomme, son premier nom n''est pas retenu',
  zz_as('authenticated', :inv_a, $$update public.contribution_uploads set project_name = 'Nom public' where id = 3$$) || ' ' || zz_anciennes(3),
  'ok 1 (aucune)');
select zz_check('Brouillon : publié ensuite, rien de son premier nom ne se lit',
  zz_as('authenticated', :adm_a, 'update public.contribution_uploads set approved = true where id = 3') || ' ' || zz_anciennes(3),
  'ok 1 (aucune)');

-- Dépublier, renommer, remettre en ligne.
\set lues '$q$select string_agg(slug, '' '' order by slug) from public.fiche_anciennes_adresses where contribution_id = 3$q$'
select zz_as('authenticated', :adm_a, 'update public.contribution_uploads set approved = false where id = 3') \g /dev/null
select zz_as('authenticated', :adm_a, $$update public.contribution_uploads set project_name = 'Nom de travail' where id = 3$$) \g /dev/null
select zz_as('authenticated', :adm_a, $$update public.contribution_uploads set project_name = 'Nom définitif' where id = 3$$) \g /dev/null
select zz_check('Dépublié : son ancienne adresse ne se lit plus sans compte', zz_lit('anon', null, :lues), '(rien)');
select zz_check('Dépublié : elle se lit dans son espace', zz_lit('authenticated', :adm_a, :lues), 'nom-public');
select zz_as('authenticated', :adm_a, 'update public.contribution_uploads set approved = true where id = 3') \g /dev/null
select zz_check('Remis en ligne : elle se lit, sans le nom de travail', zz_lit('anon', null, :lues), 'nom-public');

-- Personne n'écrit la table à la main.
\set refus '''permission denied for table fiche_anciennes_adresses'''
select zz_check('Écrire : pas l''administrateur de l''espace',
  zz_as('authenticated', :adm_a, $$insert into public.fiche_anciennes_adresses values ('a', 'urbanisme', 'x', 1)$$), :refus);
select zz_check('Écrire : pas sans compte',
  zz_as('anon', null, $$update public.fiche_anciennes_adresses set contribution_id = 1$$), :refus);

-- Supprimer un projet libère ses adresses.
select zz_check('Supprimer : ses anciennes adresses partent avec lui',
  zz_as('authenticated', :adm_a, 'delete from public.contribution_uploads where id = 2') || ' ' || zz_anciennes(2), 'ok 1 (aucune)');

-- Rejouée : rien ne change.
\ir ../migrations/20261227190000_anciennes_adresses_des_fiches.sql
select zz_check('Rejouée : une seule règle, un seul déclencheur, les adresses gardées',
  (select count(*) from pg_policies where tablename = 'fiche_anciennes_adresses')
  || ' ' || (select count(*) from pg_trigger where tgname = 'contribution_ancienne_adresse')
  || ' ' || zz_anciennes(3), '1 1 a/urbanisme/nom-public');

\ir resultat-essais.sql
