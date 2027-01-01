-- Le dépôt de fichiers s'ouvre pour tout espace qui existe, pas seulement « essai-… ».
--
-- Un espace préparé par Open Projets pour une collectivité (une carte montrée
-- avant une réunion, un client qui démarre) ne s'appelle pas toujours
-- « essai-… ». Ses fichiers finissaient alors hors de notre stockage, où la
-- carte ne dessine pas les tracés. Ce qui protège ne change pas : seul qui
-- écrit déjà en base ouvre un dépôt, le jeton vaut trois heures pour un seul
-- espace, et aucun fichier n'est jamais remplacé.

alter table public.depot_demo_jetons drop constraint depot_demo_jetons_espace_check;
alter table public.depot_demo_jetons add constraint depot_demo_jetons_espace_check
  check (espace ~ '^[a-z0-9][a-z0-9-]*$');

create or replace function public.ouvrir_depot_demo(p_espace text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  v_jeton text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if not exists (select 1 from public.city_branding where ville = p_espace) then
    raise exception 'Espace inconnu : %', p_espace;
  end if;
  insert into public.depot_demo_jetons (empreinte, espace)
    values (encode(sha256(convert_to(v_jeton, 'UTF8')), 'hex'), p_espace);
  return v_jeton;
end $$;
