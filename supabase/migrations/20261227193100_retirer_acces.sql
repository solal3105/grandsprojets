-- Retirer à une personne l'accès à un espace.
--
-- Avant : un accès se donnait (invitation) et un rôle se changeait
-- (set_profile_role), mais rien ne retirait un espace à un compte. Un agent
-- parti, un prestataire en fin de mission ou une adresse invitée par erreur
-- gardait son accès ; repassé contributeur, il lisait encore les signalements
-- des habitants, que toute l'équipe lit.
--
-- Après : remove_profile_space(compte, espace), le pendant de l'invitation.
--   - Un administrateur retire un compte d'un espace qu'il administre, même si
--     ce compte a d'autres espaces : il les garde, avec son rôle. Une invitation
--     fait déjà l'inverse.
--   - Personne ne retire son propre accès, et un super administrateur, qui a
--     accès à tous les espaces, ne se retire pas d'un seul. Un espace garde donc
--     toujours l'administrateur qui fait le retrait.
--   - Le compte n'est pas supprimé : il sert peut-être à Chantiers, et ses
--     projets gardent leur auteur. Sorti de son dernier espace, il redevient
--     contributeur : sans cela, une invitation ultérieure comme contributeur
--     lui rendrait en silence ses droits d'administrateur.
--   - L'effet est immédiat, session ouverte comprise : chaque règle d'accès
--     relit le profil. Le journal profiles_log note qui a retiré qui, et quand.
--
-- Essais : supabase/tests/acces-retire.sql (base locale).

-- 1. La garde ---------------------------------------------------------------------
--
-- Un seul changement : un administrateur de ville peut retirer d'un compte un
-- espace qu'il administre. Il n'en ajoute toujours aucun, et ne change le rôle
-- que d'un compte dont tous les espaces sont les siens.

create or replace function public.profiles_rights_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller        uuid := auth.uid();
  v_caller_role   text;
  v_caller_ville  text[];
  v_target_ville  text[];
begin
  -- Sans utilisateur (clé de service, inscription, éditeur SQL, migration) : rien à vérifier
  if v_caller is null then
    return coalesce(new, old);
  end if;

  select role, coalesce(ville, '{}')
    into v_caller_role, v_caller_ville
    from public.profiles
   where id = v_caller;

  if v_caller_role is distinct from 'admin' then
    raise exception 'Seul un administrateur peut changer les droits d''un compte.'
      using errcode = 'insufficient_privilege';
  end if;

  if tg_op = 'UPDATE' and new.id is distinct from old.id then
    raise exception 'Un profil ne peut pas être rattaché à un autre compte.'
      using errcode = 'insufficient_privilege';
  end if;

  if coalesce(old.id, new.id) = v_caller then
    raise exception 'Vous ne pouvez pas changer vos propres droits. Demandez-le à un autre administrateur.'
      using errcode = 'insufficient_privilege';
  end if;

  if tg_op <> 'DELETE' and (new.role is null or new.role not in ('admin', 'invited')) then
    raise exception 'Le rôle demandé est inconnu.'
      using errcode = 'invalid_parameter_value';
  end if;

  -- Super administrateur : tout autre compte
  if 'global' = any(v_caller_ville) then
    return coalesce(new, old);
  end if;

  -- Administrateur de ville
  if tg_op <> 'UPDATE' then
    raise exception 'Seul un super administrateur peut créer ou supprimer un profil.'
      using errcode = 'insufficient_privilege';
  end if;

  v_target_ville := coalesce(old.ville, '{}');

  if 'global' = any(v_target_ville) then
    raise exception 'Ce compte est super administrateur : seul un super administrateur peut le modifier.'
      using errcode = 'insufficient_privilege';
  end if;

  if cardinality(v_target_ville) = 0 then
    raise exception 'Ce compte n''est rattaché à aucun espace : seul un super administrateur peut le modifier.'
      using errcode = 'insufficient_privilege';
  end if;

  -- Les espaces : il en retire des siens, il n'en ajoute pas
  if new.ville is distinct from old.ville
     and not (coalesce(new.ville, '{}') <@ v_target_ville
              and array(select unnest(v_target_ville) except select unnest(new.ville)) <@ v_caller_ville) then
    raise exception 'Vous ne pouvez retirer un compte que d''un espace que vous administrez. Pour donner accès à un espace, envoyez une invitation.'
      using errcode = 'insufficient_privilege';
  end if;

  -- Le rôle vaut pour tous les espaces du compte : il faut les administrer tous
  if new.role is distinct from old.role and not (v_target_ville <@ v_caller_ville) then
    raise exception 'Ce compte a aussi accès à un espace que vous n''administrez pas : seul un super administrateur peut changer son rôle.'
      using errcode = 'insufficient_privilege';
  end if;

  return new;
end;
$$;

-- 2. La porte de l'administration ----------------------------------------------------

create or replace function public.remove_profile_space(p_profile uuid, p_ville text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ville text[];
begin
  -- La garde ne vérifie pas les écritures sans utilisateur : cette porte n'est
  -- faite que pour un utilisateur connecté.
  if auth.uid() is null then
    raise exception 'Connexion requise.'
      using errcode = 'insufficient_privilege';
  end if;

  -- Avant toute lecture du compte : on n'apprend rien d'un espace qu'on n'administre pas
  if public.is_admin_for_ville(p_ville) is not true then
    raise exception 'Seul un administrateur de cet espace peut en retirer l''accès.'
      using errcode = 'insufficient_privilege';
  end if;

  select coalesce(ville, '{}') into v_ville
    from public.profiles
   where id = p_profile
     for update;

  if 'global' = any(v_ville) then
    raise exception 'Ce compte est super administrateur : il a accès à tous les espaces.'
      using errcode = 'insufficient_privilege';
  end if;

  if (p_ville = any(v_ville)) is not true then
    raise exception 'Ce compte n''a déjà plus accès à cet espace.'
      using errcode = 'no_data_found';
  end if;

  v_ville := array_remove(v_ville, p_ville);
  update public.profiles
     set ville = v_ville,
         role  = case when cardinality(v_ville) = 0 then 'invited' else role end
   where id = p_profile;
end;
$$;

comment on function public.remove_profile_space(uuid, text) is
  'Retire à un compte l''accès à un espace, au nom de l''utilisateur connecté, qui administre cet espace. Le compte garde ses autres espaces ; sans espace, il redevient contributeur. Les droits sont vérifiés par la garde profiles_rights_guard.';

revoke all on function public.remove_profile_space(uuid, text) from public, anon;
grant execute on function public.remove_profile_space(uuid, text) to authenticated;

-- Retour arrière :
--   drop function if exists public.remove_profile_space(uuid, text);
--   puis profiles_rights_guard() telle que dans 20261110100000 (un compte déjà
--   retiré le reste ; une invitation lui rend l'accès).
