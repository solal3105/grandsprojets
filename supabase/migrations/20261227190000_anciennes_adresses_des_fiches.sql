-- L'ancienne adresse d'une fiche mène toujours à son projet.
--
-- L'adresse d'une fiche (/fiche/{ville}/{category_slug}/{slug}) se calcule sur
-- le nom, la catégorie et l'espace du projet. Deux défauts, constatés le
-- 27/12/2026 :
--   - renommer un projet, le changer de catégorie ou renommer sa catégorie
--     change son adresse, et l'ancienne répondait en 404 : le résultat de
--     Google, un lien partagé ou un QR code ne menaient plus à rien ;
--   - le déclencheur recalculait l'adresse à chaque enregistrement du
--     formulaire, qui renvoie toujours le nom et la catégorie. Pour les 496
--     fiches publiées réécrites à la main sous leur adresse d'origine, corriger
--     une faute dans la description suffisait à la changer.
--
-- Désormais :
--   - l'adresse ne se recalcule que si le nom, la catégorie ou l'espace change
--     vraiment ;
--   - toute adresse qu'un projet publié quitte est retenue ici avec son projet.
--     fiche-ssr y répond par une redirection 301 vers l'adresse du moment, lue
--     sur le projet : plusieurs renommages, ou un retour au premier nom, ne
--     font ni chaîne ni boucle ;
--   - un autre projet ne prend jamais une adresse retenue, il reçoit le suffixe
--     habituel : un ancien lien ne mène pas à un projet voisin.
--
-- Seule une adresse qui a été publique est retenue, et elle ne se lit que si
-- son projet se lit : le premier nom d'un brouillon ne sort pas de son espace.
-- fiche_redirections garde son rôle, les fiches retirées ou fusionnées à la main.
--
-- Essais : supabase/tests/anciennes-adresses.sql (base locale).

create table if not exists public.fiche_anciennes_adresses (
  ville text not null,
  category_slug text not null,
  slug text not null,
  contribution_id bigint not null references public.contribution_uploads (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (ville, category_slug, slug)
);

create index if not exists fiche_anciennes_adresses_contribution_idx
  on public.fiche_anciennes_adresses (contribution_id);

comment on table public.fiche_anciennes_adresses is
  'Adresses publiques qu''un projet a quittées (renommé, rangé ailleurs, dépublié) : fiche-ssr les redirige en 301 vers son adresse du moment. Écrite par la base seule.';

alter table public.fiche_anciennes_adresses enable row level security;

-- Aucune règle d'écriture : seul le déclencheur, aux droits du propriétaire, y écrit.
revoke all on public.fiche_anciennes_adresses from anon, authenticated;
grant select on public.fiche_anciennes_adresses to anon, authenticated;

-- Une adresse suit la lecture de son projet (ses règles s'appliquent dans la
-- sous-requête). « create policy » n'a pas de « if not exists ».
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'fiche_anciennes_adresses' and policyname = 'fiche_anciennes_adresses_lecture') then
    create policy fiche_anciennes_adresses_lecture on public.fiche_anciennes_adresses
      for select using (exists (select 1 from public.contribution_uploads c where c.id = contribution_id));
  end if;
end;
$$;

-- L'adresse d'un projet -------------------------------------------------------

create or replace function public.trg_contribution_slugs()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_slug text;
begin
  -- Un enregistrement qui renvoie les mêmes valeurs ne touche pas à l'adresse
  if tg_op = 'UPDATE'
     and (new.project_name, new.category, new.ville) is not distinct from (old.project_name, old.category, old.ville) then
    return new;
  end if;

  new.category_slug := public.slugify(new.category);
  base_slug         := public.slugify(new.project_name);

  -- Collision : l'adresse est celle d'un autre projet, ou l'a été en public
  new.slug := case when exists (
    select 1 from public.contribution_uploads
     where category_slug       = new.category_slug
       and slug                = base_slug
       and coalesce(ville, '') = coalesce(new.ville, '')
       and id                 <> new.id
  ) or exists (
    select 1 from public.fiche_anciennes_adresses
     where ville           = new.ville
       and category_slug   = new.category_slug
       and slug            = base_slug
       and contribution_id <> new.id
  ) then base_slug || '-' || new.id else base_slug end;
  return new;
end;
$$;

-- L'adresse qu'un projet publié quitte ----------------------------------------
--
-- Retenue aussi quand il est dépublié : renommé pendant ce temps puis remis en
-- ligne, son ancienne adresse y mène encore.

create or replace function public.retenir_ancienne_adresse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.fiche_anciennes_adresses (ville, category_slug, slug, contribution_id)
  values (old.ville, old.category_slug, old.slug, old.id)
  on conflict (ville, category_slug, slug) do update set contribution_id = excluded.contribution_id;
  return null;
end;
$$;

revoke execute on function public.retenir_ancienne_adresse() from public, anon, authenticated;

create or replace trigger contribution_ancienne_adresse
  after update on public.contribution_uploads
  for each row
  when (
    old.approved
    and old.ville is not null and old.category_slug is not null and old.slug is not null
    and (not new.approved
         or (old.ville, old.category_slug, old.slug) is distinct from (new.ville, new.category_slug, new.slug))
  )
  execute function public.retenir_ancienne_adresse();

-- Retour arrière (aucune donnée des projets touchée) : retirer le déclencheur
-- contribution_ancienne_adresse et la fonction retenir_ancienne_adresse(), puis
-- rejouer trg_contribution_slugs() de 20261224030000. La table peut rester,
-- fiche-ssr y lit les adresses déjà retenues.
