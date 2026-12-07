-- L'adresse d'une fiche retirée ou fusionnée dans une autre mène, en 301, à la
-- page qui la remplace. Sans elle, fiche-ssr servait l'adresse disparue en 200
-- hors index et Google oubliait la page, avec ce qu'elle avait gagné.
-- Né le 06/12/2026 quand les fiches des cartes de démo les plus visitées ont été
-- réécrites à la main : deux fiches d'un même projet n'en font plus qu'une, et
-- quelques fiches sans vrai projet sont retirées.

create table if not exists public.fiche_redirections (
  id bigint generated always as identity primary key,
  ville text not null,
  category_slug text not null,
  slug text not null,
  -- la fiche qui la remplace, ou la page de la ville quand rien ne la remplace
  cible text not null constraint fiche_redirections_cible_interne
    check (cible ~ '^/(fiche|ville)/[a-z0-9-]+(/[a-z0-9-]+/[a-z0-9-]+)?$'),
  created_at timestamptz not null default now(),
  unique (ville, category_slug, slug)
);

comment on table public.fiche_redirections is
  'Adresses de fiches retirées ou fusionnées, et la page vers laquelle fiche-ssr les redirige en 301.';

alter table public.fiche_redirections enable row level security;

-- Une adresse et sa cible sont publiques : la redirection les montre à tous.
create policy fiche_redirections_lecture on public.fiche_redirections
  for select using (true);

-- Comme tout ce qui appartient à une ville : ses administrateurs seuls l'écrivent.
create policy fiche_redirections_ajout on public.fiche_redirections
  for insert with check (public.is_admin_for_ville(ville));
create policy fiche_redirections_modification on public.fiche_redirections
  for update using (public.is_admin_for_ville(ville))
  with check (public.is_admin_for_ville(ville));
create policy fiche_redirections_retrait on public.fiche_redirections
  for delete using (public.is_admin_for_ville(ville));

grant select on public.fiche_redirections to anon, authenticated;
grant insert, update, delete on public.fiche_redirections to authenticated;
