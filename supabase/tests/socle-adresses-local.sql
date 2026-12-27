-- Le calcul de l'adresse d'un projet tel qu'il était en base le 24/12/2026 :
-- aucune migration du dépôt ne l'avait créé. Inclus (\ir) par les essais qui
-- partent de cet état, jamais joué seul.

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
