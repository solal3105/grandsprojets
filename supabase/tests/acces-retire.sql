-- Essais du retrait d'un accès à un espace (migrations 20261227193000 et
-- 20261227193100).
--
-- À rejouer après toute modification de la garde profiles_rights_guard, de
-- remove_profile_space(), ou des droits d'un auteur sur ses projets, ses
-- fichiers et ses chantiers. Base locale jetable, jamais le projet Supabase.
--
--   createdb essai_retrait
--   psql -v ON_ERROR_STOP=1 -d essai_retrait \
--     -f supabase/tests/socle-local.sql \
--     -f supabase/tests/socle-stockage-local.sql \
--     -f supabase/tests/socle-ecritures-local.sql \
--     -f supabase/tests/socle-fichiers-local.sql \
--     -f supabase/tests/socle-travaux-local.sql \
--     -f supabase/tests/acces-retire.sql
--   dropdb essai_retrait
--
-- Toutes les lignes doivent afficher OK ; le script s'arrête en erreur sinon.
-- Il part de l'état laissé par les migrations précédentes, constate ce qu'une
-- personne sortie de l'espace garde, applique les deux migrations, puis retire
-- des accès rôle par rôle.

\ir outils-essais.sql
\ir jeu-profils.sql
\ir ../migrations/20261110100000_profils_droits_gardes.sql
\ir ../migrations/20261110110000_profils_ecriture_directe_fermee.sql
\ir ../migrations/20261110130000_stockage_lecture_par_compartiment.sql
\ir ../migrations/20261110140000_ecritures_par_ville.sql
\ir ../migrations/20261110150000_fichiers_par_projet.sql
\ir ../migrations/20261224030100_proposition_dans_ses_espaces.sql

-- Les deux règles de lecture des projets, telles que 20261224030000 les a laissées
alter policy contrib_read_all on public.contribution_uploads rename to contribution_uploads_publies;
alter policy "public read contribution uploads" on public.contribution_uploads rename to contribution_uploads_espace;
alter policy contribution_uploads_publies on public.contribution_uploads to public using (approved);
alter policy contribution_uploads_espace on public.contribution_uploads to authenticated
  using (created_by = auth.uid() or public.is_contributor_for_ville(ville));

\set base 'https://exemple.supabase.co/storage/v1/object/public/uploads/'

-- L'agent, contributeur de a, a un projet publié, un brouillon, un dossier, des
-- fichiers et un chantier à valider. inv_ab, de a et b, a un brouillon dans chacun.
insert into public.contribution_uploads (id, project_name, category, ville, created_by, approved, geojson_url, cover_url) values
  (1, 'Publié',        'urbanisme', 'a', :inv_a,  true,  :'base' || 'geojson/projects/urbanisme/p1.geojson', :'base' || 'img/cover/urbanisme/p1.jpg'),
  (2, 'Brouillon',     'urbanisme', 'a', :inv_a,  false, :'base' || 'geojson/projects/urbanisme/p2.geojson', null),
  (3, 'De ab dans a',  'urbanisme', 'a', :inv_ab, false, :'base' || 'geojson/projects/urbanisme/p3.geojson', null),
  (4, 'De ab dans b',  'urbanisme', 'b', :inv_ab, false, :'base' || 'geojson/projects/urbanisme/p4.geojson', null);
insert into public.consultation_dossiers (id, project_name, category, title, pdf_url, contribution_id) values
  (101, 'Publié', 'urbanisme', 'Dossier', :'base' || 'pdfs/projects/urbanisme/p1.pdf', 1);
insert into public.city_travaux (id, ville, name, approved) values
  ('00000000-0000-4000-9000-000000000001', 'a', 'Chantier à valider', false);
update public.city_travaux set created_by = :inv_a, approved = false;
insert into storage.objects (bucket_id, name, owner) values
  ('uploads', 'geojson/projects/urbanisme/p1.geojson', :inv_a),
  ('uploads', 'img/cover/urbanisme/p1.jpg',            :inv_a),
  ('uploads', 'geojson/projects/urbanisme/p2.geojson', :inv_a),
  ('uploads', 'pdfs/projects/urbanisme/p1.pdf',        :inv_a),
  ('uploads', 'img/articles/urbanisme/p1-image.png',   :inv_a),
  ('uploads', 'geojson/projects/urbanisme/p3.geojson', :inv_ab),
  ('uploads', 'geojson/projects/urbanisme/p4.geojson', :inv_ab),
  ('uploads', 'geojson/projects/urbanisme/depot.geojson', :inv_ab);

\set projets   '$q$select string_agg(id::text, '' '' order by id) from public.contribution_uploads$q$'
\set fichiers  '$q$select string_agg(split_part(name, ''/'', -1), '' '' order by name) from storage.objects where bucket_id = ''uploads''$q$'
\set chantiers '$q$select count(*) from public.city_travaux$q$'
\set decrire   '$q$update public.contribution_uploads set description = ''revu'' where id = 1$q$'
\set effacer   '$q$delete from public.contribution_uploads where id = 1$q$'
\set remplacer '$q$update storage.objects set owner = owner where bucket_id = ''uploads'' and name = ''img/cover/urbanisme/p1.jpg''$q$'
\set jeter     '$q$delete from storage.objects where bucket_id = ''uploads'' and name = ''img/cover/urbanisme/p1.jpg''$q$'
\set intituler '$q$update public.consultation_dossiers set title = ''revu'' where id = 101$q$'
\set nommer    '$q$update public.city_travaux set name = ''revu''$q$'

-- Un essai qui réussit une écriture la défait : chaque temps part du même état.
create function public.zz_essaie(p_user uuid, p_sql text) returns text language plpgsql as $$
declare v text;
begin
  begin
    v := public.zz_as('authenticated', p_user, p_sql);
    raise exception 'zz_defaire';
  exception when others then
    if sqlerrm <> 'zz_defaire' then raise; end if;
  end;
  return v;
end;
$$;

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 1 : avant, ce que garde une personne sortie de l'espace
-- ═════════════════════════════════════════════════════════════════════════════

update public.profiles set ville = '{}' where id = :inv_a;
select zz_check('Avant : la personne partie lit encore son brouillon',
  zz_lit('authenticated', :inv_a, :projets), '1 2');
select zz_check('Avant : elle modifie encore son projet publié',      zz_essaie(:inv_a, :decrire), 'ok 1');
select zz_check('Avant : elle le supprime',                           zz_essaie(:inv_a, :effacer), 'ok 1');
select zz_check('Avant : elle en remplace la couverture',             zz_essaie(:inv_a, :remplacer), 'ok 1');
select zz_check('Avant : elle modifie encore son chantier à valider', zz_essaie(:inv_a, :nommer), 'ok 1');
update public.profiles set ville = '{a}' where id = :inv_a;

\ir ../migrations/20261227193000_auteur_dans_ses_espaces.sql
\ir ../migrations/20261227193100_retirer_acces.sql

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 2 : qui est de l'espace garde ses droits
-- ═════════════════════════════════════════════════════════════════════════════

select zz_check('Membre : l''auteur lit les projets de son espace', zz_lit('authenticated', :inv_a, :projets), '1 2 3');
select zz_check('Membre : il modifie son projet publié',            zz_essaie(:inv_a, :decrire), 'ok 1');
select zz_check('Membre : il le supprime',                          zz_essaie(:inv_a, :effacer), 'ok 1');
select zz_check('Membre : il ne se publie toujours pas lui-même',
  zz_essaie(:inv_a, 'update public.contribution_uploads set approved = true where id = 2'), 'new row violates row-level security policy%');
select zz_check('Membre : il ne déplace pas son projet ailleurs',
  zz_essaie(:inv_a, $$update public.contribution_uploads set ville = 'b' where id = 2$$), 'new row violates row-level security policy%');
select zz_check('Membre : celui de a et b déplace le sien de l''un à l''autre',
  zz_essaie(:inv_ab, $$update public.contribution_uploads set ville = 'b' where id = 3$$), 'ok 1');
select zz_check('Membre : il remplace sa couverture',               zz_essaie(:inv_a, :remplacer), 'ok 1');
select zz_check('Membre : il la supprime',                          zz_essaie(:inv_a, :jeter), 'ok 1');
select zz_check('Membre : il modifie son document',                 zz_essaie(:inv_a, :intituler), 'ok 1');
select zz_check('Membre : il modifie son chantier à valider',       zz_essaie(:inv_a, :nommer), 'ok 1');
select zz_check('Membre : ses fichiers, image d''article comprise',
  zz_lit('authenticated', :inv_a, :fichiers), 'p1.geojson p2.geojson p1-image.png p1.jpg p1.pdf');
select zz_check('Membre : un fichier déposé dont le projet n''est pas encore enregistré reste à qui l''a déposé',
  zz_lit('authenticated', :inv_ab, :fichiers), 'depot.geojson p3.geojson p4.geojson');

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 3 : qui retire l'accès de qui
-- ═════════════════════════════════════════════════════════════════════════════

\set retirer '''select public.remove_profile_space(%L, %L)'''

select zz_check('Refus : un contributeur',
  zz_as('authenticated', :inv_ab, format(:retirer, :inv_a, 'a')), 'Seul un administrateur de cet espace%');
select zz_check('Refus : l''administrateur d''un autre espace',
  zz_as('authenticated', :adm_b, format(:retirer, :inv_a, 'a')), 'Seul un administrateur de cet espace%');
select zz_check('Refus : un administrateur de a, pour l''espace b d''un compte de a et b',
  zz_as('authenticated', :adm_a, format(:retirer, :inv_ab, 'b')), 'Seul un administrateur de cet espace%');
select zz_check('Refus : un administrateur sans espace',
  zz_as('authenticated', :adm_0, format(:retirer, :inv_a, 'a')), 'Seul un administrateur de cet espace%');
select zz_check('Refus : son propre accès',
  zz_as('authenticated', :adm_a, format(:retirer, :adm_a, 'a')), 'Vous ne pouvez pas changer vos propres droits%');
select zz_check('Refus : un super administrateur, par l''administrateur d''un espace',
  zz_as('authenticated', :adm_a, format(:retirer, :glob_a, 'a')), 'Ce compte est super administrateur%');
select zz_check('Refus : ... et par un autre super administrateur',
  zz_as('authenticated', :glob, format(:retirer, :glob_a, 'a')), 'Ce compte est super administrateur%');
select zz_check('Refus : ... ni son accès à tout',
  zz_as('authenticated', :glob, format(:retirer, :glob_a, 'global')), 'Ce compte est super administrateur%');
select zz_check('Refus : un compte qui n''est pas de l''espace',
  zz_as('authenticated', :adm_a, format(:retirer, :adm_b, 'a')), 'Ce compte n''a déjà plus accès%');
select zz_check('Refus : un compte inconnu',
  zz_as('authenticated', :adm_a, format(:retirer, :inconnu, 'a')), 'Ce compte n''a déjà plus accès%');
select zz_check('Refus : sans espace nommé',
  zz_as('authenticated', :adm_a, format(:retirer, :inv_a, null)), 'Seul un administrateur de cet espace%');
select zz_check('Refus : un anonyme',
  zz_as('anon', null, format(:retirer, :inv_a, 'a')), 'permission denied for function%');
select zz_check('Refus : la clé de service, qui écrit autrement',
  zz_as('service_role', null, format(:retirer, :inv_a, 'a')), 'Connexion requise%');
select zz_check('Refus : l''écriture directe reste fermée',
  zz_as('authenticated', :adm_a, format('update public.profiles set ville = ''{}'' where id = %L', :inv_a)), 'permission denied for table profiles');
select zz_check('... aucun compte n''a bougé',
  (select string_agg(ville::text, ' ' order by id) from public.profiles where id in (:inv_a, :inv_ab, :glob_a, :adm_a, :adm_b)), '{global,a} {a} {b} {a} {a,b}');

select zz_check('L''administrateur de a retire son contributeur',
  zz_as('authenticated', :adm_a, format(:retirer, :inv_a, 'a')), 'ok 1');
select zz_check('... qui n''a plus d''espace', (select role || ' ' || ville::text from public.profiles where id = :inv_a), 'invited {}');
select zz_check('... et le journal dit qui, quoi, par où',
  (select format('%s %s>%s par %s via %s', action, old_ville, new_ville, changed_by_email, changed_via)
     from public.profiles_log where profile_id = :inv_a order by id desc limit 1),
  'update {a}>{} par adm-a@test.invalid via authenticated');
select zz_check('Le retirer une seconde fois le dit',
  zz_as('authenticated', :adm_a, format(:retirer, :inv_a, 'a')), 'Ce compte n''a déjà plus accès%');

select zz_check('Un compte de a et b se retire de a',
  zz_as('authenticated', :adm_a, format(:retirer, :inv_ab, 'a')), 'ok 1');
select zz_check('... et garde b', (select role || ' ' || ville::text from public.profiles where id = :inv_ab), 'invited {b}');
select zz_check('Un administrateur de a et b retiré de a',
  zz_as('authenticated', :adm_a, format(:retirer, :adm_ab, 'a')), 'ok 1');
select zz_check('... reste administrateur de b', (select role || ' ' || ville::text from public.profiles where id = :adm_ab), 'admin {b}');
select zz_check('Un super administrateur retire le dernier espace d''un administrateur',
  zz_as('authenticated', :glob, format(:retirer, :adm_b, 'b')), 'ok 1');
select zz_check('... qui redevient contributeur', (select role || ' ' || ville::text from public.profiles where id = :adm_b), 'invited {}');

-- ═════════════════════════════════════════════════════════════════════════════
-- TEMPS 4 : il ne reste rien derrière, sans attendre la fin de sa session
-- ═════════════════════════════════════════════════════════════════════════════

select zz_check('Partie : elle ne lit plus que ce qui est publié', zz_lit('authenticated', :inv_a, :projets), '1');
select zz_check('Partie : elle ne modifie plus son projet publié', zz_essaie(:inv_a, :decrire), 'ok 0');
select zz_check('Partie : ni ne le supprime',                      zz_essaie(:inv_a, :effacer), 'ok 0');
select zz_check('Partie : ni n''en propose un autre',
  zz_essaie(:inv_a, $$insert into public.contribution_uploads (project_name, category, ville, approved) values ('Encore', 'urbanisme', 'a', false)$$), 'new row violates row-level security policy%');
select zz_check('Partie : ni n''en remplace la couverture',        zz_essaie(:inv_a, :remplacer), 'ok 0');
select zz_check('Partie : ni ne la supprime',                      zz_essaie(:inv_a, :jeter), 'ok 0');
select zz_check('Partie : aucun fichier ne se lit par l''API',     zz_lit('authenticated', :inv_a, :fichiers), '(rien)');
select zz_check('Partie : ni ne modifie son document',             zz_essaie(:inv_a, :intituler), 'ok 0');
select zz_check('Partie : son chantier à valider ne se lit plus',  zz_lit('authenticated', :inv_a, :chantiers), '0');
select zz_check('Partie : ni ne se modifie',                       zz_essaie(:inv_a, :nommer), 'ok 0');
select zz_check('Partie : ni ne se supprime',                      zz_essaie(:inv_a, 'delete from public.city_travaux'), 'ok 0');
select zz_check('Partie de a seulement : elle garde son brouillon de b, plus celui de a',
  zz_lit('authenticated', :inv_ab, :projets), '1 4');
select zz_check('... et ses fichiers de b, pas ceux d''un projet de a',
  zz_lit('authenticated', :inv_ab, :fichiers), 'depot.geojson p4.geojson');

select zz_check('Ses collègues : l''administrateur de a gère les projets de la personne partie',
  zz_essaie(:adm_a, :decrire), 'ok 1');
select zz_check('... avec leurs fichiers',  zz_essaie(:adm_a, :jeter), 'ok 1');
select zz_check('... et son chantier',      zz_essaie(:adm_a, :nommer), 'ok 1');
select zz_check('Ses projets restent en place, à son nom',
  (select count(*)::text from public.contribution_uploads where created_by = :inv_a), '2');

-- Une invitation (clé de service) lui rend l'accès.
select zz_check('Réinvitée : la clé de service lui rend l''espace',
  zz_as('service_role', null, format('update public.profiles set ville = ''{a}'' where id = %L', :inv_a)), 'ok 1');
select zz_check('... et ses projets avec', zz_essaie(:inv_a, :decrire), 'ok 1');

-- Rejouées : mêmes règles.
\ir ../migrations/20261227193000_auteur_dans_ses_espaces.sql
\ir ../migrations/20261227193100_retirer_acces.sql
select zz_check('Rejouées : l''administrateur de a retire encore son contributeur',
  zz_as('authenticated', :adm_a, format(:retirer, :inv_a, 'a')), 'ok 1');
select zz_check('Rejouées : ... qui ne modifie plus rien', zz_essaie(:inv_a, :decrire), 'ok 0');

\ir resultat-essais.sql
