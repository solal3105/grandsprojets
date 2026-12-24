-- Seul un super administrateur allume, éteint, renomme, déplace, ajoute ou
-- retire un module d'un espace. Ses administrateurs gardent les réglages
-- propres à chaque module (config), comme ceux de Travaux.
--
-- Avant : les règles d'écriture de city_modules (20261110140000) laissaient
-- l'administrateur d'un espace écrire toute la ligne de ses modules.
-- L'administration réserve la page Modules aux super administrateurs, mais par
-- l'API il pouvait allumer un module que son espace n'a pas pris (le relais du
-- Diagnostic terrain, service payant, ne regarde que city_modules.enabled),
-- changer la clé d'un module allumé pour en faire un autre, en éteindre, en
-- renommer ou en supprimer.
--
-- Après :
--   - ajouter : l'administrateur de l'espace n'ajoute qu'un module éteint
--     (les réglages de Travaux créent ainsi la ligne d'un module jamais
--     réglé) ; un module allumé s'ajoute par un super administrateur ;
--   - modifier : la garde city_modules_guard refuse, en français et sous le
--     code des droits, tout changement de l'espace, de la clé, du nom, de
--     l'icône, de la place ou de l'état qui ne vient pas d'un super
--     administrateur ; config et updated_at restent aux administrateurs de
--     l'espace ;
--   - supprimer : un super administrateur.
-- La clé de service (fonctions serveur, création d'un espace de démonstration),
-- l'éditeur SQL et les migrations passent comme avant.
--
-- Essais : supabase/tests/modules-super-admin.sql (base locale).

alter policy city_modules_insert_admin on public.city_modules
  with check (public.is_admin_for_ville(ville) and (not enabled or public.is_global_admin()));

alter policy city_modules_delete_admin on public.city_modules
  using (public.is_global_admin());

create or replace function public.city_modules_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Sans utilisateur (clé de service, éditeur SQL, migration) : rien à vérifier
  if auth.uid() is null then
    return new;
  end if;

  if not public.is_global_admin() then
    raise exception 'Seul un super administrateur peut allumer, éteindre, renommer ou déplacer un module'
      using errcode = 'insufficient_privilege';
  end if;

  return new;
end;
$$;

comment on function public.city_modules_guard() is
  'Garde de city_modules : seul un super administrateur change l''espace, la clé, le nom, l''icône, la place ou l''état d''un module.';

create or replace trigger city_modules_guard
  before update of ville, module_key, label, icon_class, sort_order, enabled on public.city_modules
  for each row
  when ((old.ville, old.module_key, old.label, old.icon_class, old.sort_order, old.enabled)
        is distinct from (new.ville, new.module_key, new.label, new.icon_class, new.sort_order, new.enabled))
  execute function public.city_modules_guard();

-- Retour arrière (les règles d'avant, aucune donnée touchée ; rejouer cette
-- migration rallume la garde) :
--
--   alter policy city_modules_insert_admin on public.city_modules with check (public.is_admin_for_ville(ville));
--   alter policy city_modules_delete_admin on public.city_modules using (public.is_admin_for_ville(ville));
--   alter table public.city_modules disable trigger city_modules_guard;
