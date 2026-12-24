-- Un projet non publié ne se lit plus que dans son espace.
--
-- Avant : contribution_uploads avait deux règles de lecture ouvertes à tous
-- (contrib_read_all et « public read contribution uploads », using true). La
-- clé publique de l'API, posée dans chaque page du site, rendait donc à
-- n'importe qui les projets non publiés de tous les espaces (314 dans 50
-- espaces le 24 décembre 2026), et consultation_dossiers les documents qui
-- leur sont rattachés (64).
--
-- Après :
--   - un projet publié se lit par tous (contribution_uploads_publies) ; un
--     projet se lit aussi par qui l'a proposé et par les comptes de son espace
--     (contribution_uploads_espace, is_contributor_for_ville : ses
--     administrateurs, ses contributeurs, les super administrateurs). Ce sont
--     les deux règles d'avant, en double, renommées et resserrées ;
--   - un document se lit si son projet se lit (les règles du projet
--     s'appliquent dans la sous-requête), ou s'il n'est rattaché à aucun
--     projet, comme les 426 anciens documents d'avant le rattachement, publics
--     comme avant.
--
-- L'adresse d'un projet (category_slug, slug) se calcule toujours sur tous les
-- projets de son espace : le déclencheur set_contribution_slugs, qui lisait la
-- table avec les droits de qui écrit, passe aux droits de son propriétaire.
-- Sinon l'auteur d'un projet qui a quitté son espace ne verrait plus les
-- brouillons des autres, et deux projets pourraient prendre la même adresse.
--
-- Ce qui ne change pas : la carte, les fiches, les plans du site et les
-- fonctions serveur ne demandent que des projets publiés (approved=eq.true) ;
-- l'administration montre à chaque compte d'un espace les mêmes projets
-- qu'avant. Les règles d'écriture, et can_write_consultation_dossier() ou
-- can_write_project_file(), qui lisent les projets avec les droits du compte,
-- trouvent toujours ceux qu'il a le droit d'écrire. La clé de service ne passe
-- pas par ces règles.
--
-- Essais : supabase/tests/projets-non-publies.sql (base locale).

do $$
begin
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'contribution_uploads' and policyname = 'contrib_read_all') then
    alter policy contrib_read_all on public.contribution_uploads rename to contribution_uploads_publies;
  end if;
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'contribution_uploads' and policyname = 'public read contribution uploads') then
    alter policy "public read contribution uploads" on public.contribution_uploads rename to contribution_uploads_espace;
  end if;
end;
$$;

alter policy contribution_uploads_publies on public.contribution_uploads
  to public
  using (approved);

-- Sans sous-requête, même (select auth.uid()) : la règle de modification par
-- l'auteur (contrib_update_owner) relit le projet dans la même table pour
-- comparer approved et ville, et Postgres refuse alors toute modification
-- (« infinite recursion detected in policy ») si cette lecture en contient une.
alter policy contribution_uploads_espace on public.contribution_uploads
  to authenticated
  using (created_by = auth.uid() or public.is_contributor_for_ville(ville));

alter policy consultation_dossiers_select on public.consultation_dossiers
  using (
    contribution_id is null
    or exists (select 1 from public.contribution_uploads c where c.id = contribution_id)
  );

-- L'adresse d'un projet, calculée sur tous les projets de son espace ----------
--
-- Même calcul qu'avant (aucune migration du dépôt ne le créait), aux droits du
-- propriétaire, chaque objet nommé avec son schéma. slugify() reçoit son propre
-- chemin : unaccent et son dictionnaire sont dans public, et elle est appelée
-- d'ici avec un chemin vide.

alter function public.slugify(text) set search_path = public;

create or replace function public.trg_contribution_slugs()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_slug    text;
  exists_count int;
begin
  new.category_slug := public.slugify(new.category);
  base_slug         := public.slugify(new.project_name);

  -- Collision : même (category_slug, slug, ville) pour un autre projet
  select count(*) into exists_count
    from public.contribution_uploads
   where category_slug       = new.category_slug
     and slug                = base_slug
     and coalesce(ville, '') = coalesce(new.ville, '')
     and id                 <> coalesce(new.id, -1);

  new.slug := case when exists_count > 0 then base_slug || '-' || new.id else base_slug end;
  return new;
end;
$$;

-- Retour arrière (les lectures et le déclencheur d'avant, aucune donnée touchée) :
--
--   alter policy contribution_uploads_publies on public.contribution_uploads using (true);
--   alter policy consultation_dossiers_select on public.consultation_dossiers using (true);
--   alter function public.trg_contribution_slugs() security invoker reset search_path;
--   alter function public.slugify(text) reset search_path;
--
-- (Le corps du déclencheur peut rester : avec les droits de qui écrit, les noms
-- précédés de « public. » désignent les mêmes objets qu'avant.)
