-- La copie de sauvegarde des fichiers du stockage.
--
-- Supabase sauvegarde la base chaque jour, jamais les fichiers : une photo
-- d'habitant, un arrêté signé ou un plan effacés par erreur l'étaient pour de bon.
-- La fonction sauvegarde-fichiers-scheduled les copie chez un autre hébergeur ;
-- cette migration lui donne la liste des fichiers, et le carnet des demandes de
-- restauration.
--
-- Essais : tests/unauth.sauvegarde-fichiers.spec.js (PGlite).

-- Tous les fichiers qu'on ne saurait pas refaire, dans une seule valeur : l'API
-- plafonne le nombre de lignes rendues, pas la taille d'une valeur. Seuls manquent
-- les dossiers des cartes d'essai (uploads/demo/essai-…), que le générateur refait
-- et qui pèsent à eux seuls plus que tout le reste.
create function public.fichiers_a_sauvegarder()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'compartiment', o.bucket_id,
    'nom', o.name,
    'version', floor(extract(epoch from o.updated_at) * 1000)::bigint,
    'octets', (o.metadata->>'size')::bigint,
    'type', o.metadata->>'mimetype'
  ) order by o.updated_at desc), '[]'::jsonb)
  from storage.objects o
  where o.metadata is not null
    and not (o.bucket_id = 'uploads' and o.name like 'demo/essai-%')
$$;
comment on function public.fichiers_a_sauvegarder() is
  'Les fichiers du stockage à copier chez un autre hébergeur (sauvegarde-fichiers-scheduled, clé de service seule).';
revoke all on function public.fichiers_a_sauvegarder() from public, anon, authenticated;
grant execute on function public.fichiers_a_sauvegarder() to service_role;

-- Une demande de restauration est une ligne : la fonction la lit à son passage
-- suivant, remet chaque fichier qui manque sous ce dossier, et écrit ce qu'elle a
-- fait. Elle ne remplace jamais un fichier présent. Aucun rôle de l'API n'en ouvre.
create table public.fichiers_restaurations (
  id bigint generated always as identity primary key,
  compartiment text not null,
  dossier text not null default '',
  demandee_le timestamptz not null default now(),
  faite_le timestamptz,
  fichiers integer not null default 0
);
comment on table public.fichiers_restaurations is
  'Demandes de restauration : tout fichier disparu de ce compartiment, sous ce début de chemin, est remis depuis la copie de sauvegarde.';
alter table public.fichiers_restaurations enable row level security;
revoke all on public.fichiers_restaurations from anon, authenticated, service_role;
grant select, update on public.fichiers_restaurations to service_role;
