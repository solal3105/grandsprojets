-- L'auteur d'un projet ou d'un chantier n'y touche que tant qu'il est de l'espace.
--
-- Avant : être l'auteur suffisait. Une personne sortie de l'espace lisait
-- encore ses brouillons, modifiait ou supprimait ses projets, publiés compris,
-- et remplaçait ou supprimait les fichiers qu'elle avait déposés pour eux, par
-- l'API, avec une session toujours valable. Tant qu'aucun accès ne se retirait,
-- le cas ne se présentait pas : en base le 27 décembre 2026, seuls des projets
-- et des chantiers d'un compte d'essai ont un auteur hors de leur espace. La
-- migration suivante (20261227190100) permet de retirer un accès : il faut
-- qu'il ne reste rien derrière.
--
-- Après : les droits de l'auteur demandent aussi l'espace du projet
-- (is_contributor_for_ville), comme le dépôt depuis le 24 décembre. Qui est de
-- l'espace garde exactement ses droits. Un projet sans espace ne relève plus
-- que des super administrateurs. Les projets d'une personne partie restent en
-- place, et ses collègues administrateurs les gèrent.
--
-- Essais : supabase/tests/acces-retire.sql (base locale).

-- 1. Les projets --------------------------------------------------------------
--
-- Toujours aucune sous-requête dans la règle de lecture : contrib_update_owner
-- relit la table, et Postgres refuserait toute modification.

alter policy contribution_uploads_espace on public.contribution_uploads
  using (public.is_contributor_for_ville(ville));

alter policy contrib_update_owner on public.contribution_uploads
  using (created_by = auth.uid() and public.is_contributor_for_ville(ville))
  with check (
    created_by = auth.uid()
    and approved = (select c.approved from public.contribution_uploads c where c.id = contribution_uploads.id)
    and public.is_contributor_for_ville(ville)
  );

alter policy contrib_delete_owner on public.contribution_uploads
  using (created_by = auth.uid() and public.is_contributor_for_ville(ville));

-- Les documents de concertation et les fichiers d'un projet suivent la même règle.
create or replace function public.can_write_contribution(p_created_by uuid, p_ville text)
returns boolean
language sql
stable
as $$
  select (coalesce(p_created_by = auth.uid(), false) and public.is_contributor_for_ville(p_ville))
      or coalesce(public.is_admin_for_ville(p_ville), false);
$$;

comment on function public.can_write_contribution(uuid, text) is
  'Qui écrit ce qui dépend d''un projet (ses dossiers de concertation, ses fichiers) : son auteur tant qu''il est de l''espace, ou un administrateur de sa ville.';

-- 2. Les fichiers déposés -------------------------------------------------------
--
-- Le fichier que désigne un projet relève de qui peut écrire ce projet, et de
-- lui seul : l'avoir déposé ne suffit plus. Le reste (un fichier déposé dont le
-- projet n'est pas encore enregistré, une image d'article, le PDF d'un ancien
-- dossier sans projet, un fichier que plus rien ne désigne) relève toujours de
-- qui l'a déposé, tant qu'il a un espace.

create or replace function public.is_project_file(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
           select 1
             from public.contribution_uploads c
            where public.upload_path(c.geojson_url) = p_name
               or public.upload_path(c.cover_url) = p_name
               or public.upload_path(c.markdown_url) = p_name
         )
      or exists (
           select 1
             from public.consultation_dossiers d
            where public.upload_path(d.pdf_url) = p_name
              and d.contribution_id is not null
         );
$$;

comment on function public.is_project_file(text) is
  'Vrai si un projet, même non publié, ou un dossier de concertation rattaché à un projet désigne ce fichier du compartiment uploads. Aux droits du propriétaire : la réponse ne dépend pas des projets que lit l''appelant.';

create or replace function public.has_space()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and cardinality(ville) > 0);
$$;

comment on function public.has_space() is
  'Vrai si l''utilisateur connecté a au moins un espace.';

create or replace function public.can_write_upload(p_name text, p_owner uuid)
returns boolean
language sql
stable
as $$
  select case
    when (storage.foldername(p_name))[1] in ('branding', 'demo', 'diagnostic')
      then coalesce(public.is_admin_for_ville((storage.foldername(p_name))[2]), false)
    when p_name like any (array['geojson/projects/%', 'img/cover/%', 'md/projects/%',
                                'markdown/%', 'pdfs/projects/%', 'img/articles/%'])
      then public.is_global_admin()
        or public.can_write_project_file(p_name)
        or (coalesce(p_owner = auth.uid(), false) and public.has_space() and not public.is_project_file(p_name))
    else false
  end;
$$;

comment on function public.can_write_upload(text, uuid) is
  'Qui supprime ou remplace un fichier du compartiment uploads, et le lit par l''API : les administrateurs de la ville quand le chemin la porte ; qui peut écrire le projet quand un projet désigne le fichier ; sinon qui l''a déposé, tant qu''il a un espace, ou un super administrateur.';

revoke all on function public.is_project_file(text) from public, anon;
revoke all on function public.has_space() from public, anon;
grant execute on function public.is_project_file(text) to authenticated, service_role;
grant execute on function public.has_space() to authenticated, service_role;

alter policy "allow owner update uploads covers and geojson" on storage.objects
  using (bucket_id = 'uploads' and owner = auth.uid()
    and (name like 'img/cover/%' or name like 'geojson/projects/%')
    and public.can_write_upload(name, owner))
  with check (bucket_id = 'uploads' and owner = auth.uid()
    and (name like 'img/cover/%' or name like 'geojson/projects/%')
    and public.can_write_upload(name, owner));

-- 3. Les chantiers -------------------------------------------------------------------

alter policy travaux_select_own on public.city_travaux
  using (created_by = auth.uid() and public.is_contributor_for_ville(ville));
alter policy travaux_update_own_pending on public.city_travaux
  using (created_by = auth.uid() and approved = false and public.is_contributor_for_ville(ville))
  with check (created_by = auth.uid() and approved = false and public.is_contributor_for_ville(ville));
alter policy travaux_delete_own_pending on public.city_travaux
  using (created_by = auth.uid() and approved = false and public.is_contributor_for_ville(ville));

-- Retour arrière (les règles d'avant, aucune donnée touchée) :
--
--   alter policy contribution_uploads_espace on public.contribution_uploads
--     using (created_by = auth.uid() or public.is_contributor_for_ville(ville));
--   alter policy contrib_update_owner on public.contribution_uploads
--     using (created_by = auth.uid())
--     with check (created_by = auth.uid()
--       and approved = (select c.approved from public.contribution_uploads c where c.id = contribution_uploads.id)
--       and (ville is not distinct from (select c.ville from public.contribution_uploads c where c.id = contribution_uploads.id)
--         or public.is_contributor_for_ville(ville)));
--   alter policy contrib_delete_owner on public.contribution_uploads using (created_by = auth.uid());
--   alter policy travaux_select_own on public.city_travaux using (created_by = auth.uid());
--   alter policy travaux_update_own_pending on public.city_travaux
--     using (created_by = auth.uid() and approved = false) with check (created_by = auth.uid() and approved = false);
--   alter policy travaux_delete_own_pending on public.city_travaux using (created_by = auth.uid() and approved = false);
--   alter policy "allow owner update uploads covers and geojson" on storage.objects
--     using (bucket_id = 'uploads' and owner = auth.uid() and (name like 'img/cover/%' or name like 'geojson/projects/%'))
--     with check (bucket_id = 'uploads' and owner = auth.uid() and (name like 'img/cover/%' or name like 'geojson/projects/%'));
--   puis can_write_contribution() et can_write_upload() telles que dans 20261110150000,
--   et drop function public.is_project_file(text), public.has_space();
