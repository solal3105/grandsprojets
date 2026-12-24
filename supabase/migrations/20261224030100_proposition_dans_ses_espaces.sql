-- Un contributeur ne propose un projet que dans un de ses espaces.
--
-- Avant : la règle de dépôt des contributeurs (contrib_insert_non_admin)
-- vérifiait le rôle et l'auteur, pas l'espace. Tout compte connecté qui n'est
-- pas administrateur, même sans aucun espace, pouvait déposer par l'API un
-- projet non publié dans n'importe quel espace, qui entrait dans la liste des
-- projets que ses administrateurs relisent. L'administration ne le propose
-- jamais : elle écrit dans l'espace choisi, parmi ceux du profil. En base le
-- 24 décembre 2026, les 17 projets déposés par un contributeur dans un espace
-- le sont tous dans l'un des siens ; 3 essais anciens n'ont aucun espace.
--
-- Après : la même règle, plus l'espace (is_contributor_for_ville, comme la
-- modification par l'auteur depuis le 10 novembre). Un projet sans espace ne
-- se dépose plus que par un super administrateur. Les administrateurs gardent
-- leur règle (contrib_insert_admin, is_admin_for_ville).
--
-- Essais : supabase/tests/proposition-par-espace.sql (base locale).

alter policy contrib_insert_non_admin on public.contribution_uploads
  with check (
    approved = false
    and created_by = auth.uid()
    and not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    and public.is_contributor_for_ville(ville)
  );

-- Retour arrière (la règle d'avant, aucune donnée touchée) :
--
--   alter policy contrib_insert_non_admin on public.contribution_uploads
--     with check (approved = false and created_by = auth.uid()
--       and not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
