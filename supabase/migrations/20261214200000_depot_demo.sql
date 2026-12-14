-- Dépôt des fichiers d'un espace de démonstration (fonction Supabase depot-demo).
--
-- Un espace de démonstration (« essai-… ») se prépare en écrivant ses lignes en
-- base et ses fichiers (tracés, couvertures, articles, PDF, photos) dans le
-- stockage. Les lignes passent par une connexion à la base ; les fichiers, par
-- la fonction depot-demo, qui tient la clé de service et n'écrit qu'aux deux
-- dossiers de l'espace (uploads/demo/<espace>/ et travaux-geojson/<espace>/),
-- sans jamais remplacer un fichier.
--
-- Qui prépare la démonstration ouvre un dépôt par la base : ouvrir_depot_demo
-- rend un jeton valable trois heures pour un seul espace. Aucun secret ne
-- dure : la base ne garde que l'empreinte du jeton, et seul qui peut déjà
-- écrire en base peut en ouvrir un (aucun droit pour les rôles de l'API).
-- Chaque fichier déposé est noté, avec le jeton qui l'a déposé.

create table public.depot_demo_jetons (
  id uuid primary key default gen_random_uuid(),
  empreinte text not null unique check (empreinte ~ '^[0-9a-f]{64}$'),
  espace text not null check (espace ~ '^essai-[a-z0-9-]+$'),
  expire_at timestamptz not null default now() + interval '3 hours',
  created_at timestamptz not null default now()
);
comment on table public.depot_demo_jetons is
  'Jetons de dépôt des fichiers d''un espace de démonstration : empreinte seule, ouverts par ouvrir_depot_demo, lus par la fonction depot-demo (clé de service).';

create table public.depot_demo_fichiers (
  id bigint generated always as identity primary key,
  jeton_id uuid not null references public.depot_demo_jetons(id),
  espace text not null,
  chemin text not null unique,
  octets integer not null check (octets >= 0),
  created_at timestamptz not null default now()
);
comment on table public.depot_demo_fichiers is
  'Fichiers déposés par la fonction depot-demo : compartiment et chemin, taille, jeton.';
create index depot_demo_fichiers_jeton on public.depot_demo_fichiers (jeton_id);

alter table public.depot_demo_jetons enable row level security;
alter table public.depot_demo_fichiers enable row level security;
revoke all on public.depot_demo_jetons, public.depot_demo_fichiers from anon, authenticated, service_role;
grant select on public.depot_demo_jetons to service_role;
grant select, insert on public.depot_demo_fichiers to service_role;

-- Ouvre un dépôt pour un espace de démonstration qui existe. Rend le jeton en
-- clair, une seule fois.
create function public.ouvrir_depot_demo(p_espace text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  v_jeton text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if p_espace !~ '^essai-[a-z0-9-]+$' then
    raise exception 'Seul un espace de démonstration (essai-…) reçoit un dépôt';
  end if;
  if not exists (select 1 from public.city_branding where ville = p_espace) then
    raise exception 'Espace inconnu : %', p_espace;
  end if;
  insert into public.depot_demo_jetons (empreinte, espace)
    values (encode(sha256(convert_to(v_jeton, 'UTF8')), 'hex'), p_espace);
  return v_jeton;
end $$;
revoke all on function public.ouvrir_depot_demo(text) from public, anon, authenticated, service_role;
