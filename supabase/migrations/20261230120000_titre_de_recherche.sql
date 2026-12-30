-- Un titre propre aux résultats de recherche, pour une fiche.
--
-- Le titre que Google affiche est le nom du projet suivi de sa collectivité,
-- quand les deux tiennent. search_title le remplace pour une fiche, quand il
-- dit mieux ce qu'on y trouve (« Place d'Arc à Orléans : travaux, calendrier et
-- coût »). Vide, rien ne change. Le nom du projet, le h1 et l'adresse de la
-- fiche n'en dépendent pas.
--
-- À appliquer AVANT de publier le code qui le lit : fiche-ssr et l'application
-- demandent la colonne, et une colonne absente mettrait les fiches en erreur.
--
-- Essais : supabase/tests/titre-de-recherche.sql (base locale).
--
-- Retour arrière : vider la colonne suffit
--   update public.contribution_uploads set search_title = null where search_title is not null;

alter table public.contribution_uploads
  add column if not exists search_title text;

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.contribution_uploads'::regclass and conname = 'contribution_uploads_search_title') then
    alter table public.contribution_uploads
      add constraint contribution_uploads_search_title check (btrim(search_title) <> '');
  end if;
end;
$$;

comment on column public.contribution_uploads.search_title is
  'Titre de la fiche dans les résultats de recherche (balise title), à la place du nom suivi de la collectivité. Vide : le titre habituel. Effacé par la base quand le projet change de nom.';

-- Un projet renommé ne garde pas un titre écrit pour son ancien nom
create or replace function public.oublier_titre_de_recherche()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.search_title is not distinct from old.search_title then
    new.search_title := null;
  end if;
  return new;
end;
$$;

drop trigger if exists contribution_titre_de_recherche on public.contribution_uploads;
create trigger contribution_titre_de_recherche
  before update on public.contribution_uploads
  for each row when (new.project_name is distinct from old.project_name)
  execute function public.oublier_titre_de_recherche();
