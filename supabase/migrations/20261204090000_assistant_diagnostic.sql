-- Assistant du Diagnostic terrain dans l'administration.
--
-- Les administrateurs d'un espace posent leurs questions à l'assistant ; chaque
-- question est une ligne de diagnostic_questions, lue par tous les
-- administrateurs de l'espace (l'historique est commun) et écrite seulement par
-- le relais (/api/diagnostic/*, clé de service).
--
-- Budget : une enveloppe par espace et par jour (heure de Paris). Une question
-- réserve son coût maximal avant de partir, puis règle ce qu'elle a coûté ; la
-- carte de sa réponse, demandée ensuite, réserve le sien de la même façon. Le
-- plafond est passé par le relais (ENVELOPPE_MICRO dans
-- netlify/functions/lib/assistant-diagnostic.mjs) et tenu ici, sous verrou :
-- deux demandes simultanées ne dépassent jamais l'enveloppe.
--
-- Rien ici ne touche à l'ancien Diagnostic terrain : son retrait est la migration
-- suivante (20261204100000_ancien_diagnostic_retire.sql), appliquée à la mise en
-- ligne. L'assistant peut ainsi s'essayer sur un aperçu sans changer l'ancien outil.

create table public.diagnostic_questions (
  id uuid primary key,
  ville text not null check (ville ~ '^[a-z0-9-]+$'),
  conversation_id uuid not null,
  tour integer not null check (tour between 1 and 200),
  user_id uuid references auth.users(id) on delete set null,
  question text not null check (char_length(question) between 1 and 2000),
  territoire text not null check (territoire ~ '^[a-z0-9-]+$'),
  status text not null default 'running' check (status in ('running', 'complete', 'failed', 'stopped', 'expired')),
  reserved_micro bigint not null check (reserved_micro > 0),
  cost_micro bigint check (cost_micro >= 0),
  zone text check (char_length(zone) <= 300),
  answer text check (char_length(answer) <= 40000),
  carte jsonb,
  carte_demandee_at timestamptz,
  carte_cost_micro bigint not null default 0 check (carte_cost_micro >= 0),
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
comment on table public.diagnostic_questions is
  'Questions posées à l''assistant du Diagnostic terrain, par espace. Lues par les administrateurs de l''espace, écrites par le relais seul.';
create index diagnostic_questions_ville_jour on public.diagnostic_questions (ville, created_at desc);
create index diagnostic_questions_conversation on public.diagnostic_questions (conversation_id, tour);

alter table public.diagnostic_questions enable row level security;
revoke all on public.diagnostic_questions from anon, authenticated;
grant select on public.diagnostic_questions to authenticated;
grant all on public.diagnostic_questions to service_role;
create policy diagnostic_questions_select_admin on public.diagnostic_questions
  for select to authenticated using (public.is_admin_for_ville(ville));

-- Ce qu'un espace a engagé aujourd'hui (heure de Paris) : le coût réglé de
-- chaque question, sa réserve tant qu'elle ne l'est pas, et ses cartes.
create function public.diagnostic_engage_micro(p_ville text)
returns bigint language sql stable security invoker set search_path = '' as $$
  select coalesce(sum(coalesce(cost_micro, reserved_micro) + carte_cost_micro), 0)::bigint
    from public.diagnostic_questions
   where ville = p_ville
     and created_at >= date_trunc('day', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris'
$$;

-- Réserve une question dans l'enveloppe du jour de son espace. Une question
-- restée en cours plus de vingt minutes a perdu son serveur : elle passe
-- « expirée » et compte sa réserve entière, jusqu'à ce qu'un règlement tardif
-- (settle_diagnostic_question) la corrige.
create function public.reserve_diagnostic_question(
  p_id uuid, p_conversation uuid, p_tour integer, p_ville text, p_user uuid,
  p_question text, p_territoire text, p_reserve bigint, p_limit bigint
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_engage bigint;
begin
  if p_reserve <= 0 or p_limit <= 0 then raise exception 'Réservation invalide'; end if;
  perform pg_advisory_xact_lock(hashtextextended('diagnostic-questions:' || p_ville, 0));
  update public.diagnostic_questions
     set status = 'expired', cost_micro = reserved_micro, finished_at = now()
   where ville = p_ville and status = 'running' and created_at < now() - interval '20 minutes';
  v_engage := public.diagnostic_engage_micro(p_ville);
  if v_engage + p_reserve > p_limit then
    return jsonb_build_object('status', 'budget', 'engage_micro', v_engage, 'limit_micro', p_limit);
  end if;
  insert into public.diagnostic_questions (id, ville, conversation_id, tour, user_id, question, territoire, reserved_micro)
  values (p_id, p_ville, p_conversation, p_tour, p_user, p_question, p_territoire, p_reserve);
  return jsonb_build_object('status', 'reserved', 'engage_micro', v_engage + p_reserve, 'limit_micro', p_limit);
end $$;

-- Règle une question : son état final, ce qu'elle a coûté (sa réserve entière
-- quand le coût est inconnu), le lieu étudié et le texte de la réponse. Rend
-- vrai pour l'appel qui l'a réglée, faux si elle l'était déjà.
create function public.settle_diagnostic_question(
  p_id uuid, p_status text, p_cost bigint, p_zone text, p_answer text
) returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if p_status not in ('complete', 'failed', 'stopped') or p_cost < 0 then raise exception 'Règlement invalide'; end if;
  update public.diagnostic_questions
     set status = p_status,
         cost_micro = coalesce(p_cost, reserved_micro),
         zone = left(p_zone, 300),
         answer = left(p_answer, 40000),
         finished_at = now()
   where id = p_id and status in ('running', 'expired');
  return found;
end $$;

-- Réserve la carte d'une réponse terminée, une seule fois, dans l'enveloppe de
-- son espace. Elle compte sa réserve jusqu'à ce que le relais inscrive son coût
-- réel avec la carte ; une carte qui ne vient pas garde sa réserve. Rend
-- « reserved » (la carte peut partir), « deja » (elle est déjà demandée),
-- « budget » (l'enveloppe est pleine) ou « introuvable ».
create function public.reserve_diagnostic_carte(p_id uuid, p_reserve bigint, p_limit bigint)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  v_ville text;
begin
  if p_reserve <= 0 or p_limit <= 0 then raise exception 'Réservation invalide'; end if;
  select ville into v_ville from public.diagnostic_questions where id = p_id and status = 'complete';
  if v_ville is null then return 'introuvable'; end if;
  perform pg_advisory_xact_lock(hashtextextended('diagnostic-questions:' || v_ville, 0));
  if exists (select 1 from public.diagnostic_questions where id = p_id and carte_demandee_at is not null) then return 'deja'; end if;
  if public.diagnostic_engage_micro(v_ville) + p_reserve > p_limit then return 'budget'; end if;
  update public.diagnostic_questions set carte_demandee_at = now(), carte_cost_micro = p_reserve where id = p_id;
  return 'reserved';
end $$;

revoke all on function public.diagnostic_engage_micro(text) from public, anon, authenticated;
revoke all on function public.reserve_diagnostic_question(uuid, uuid, integer, text, uuid, text, text, bigint, bigint) from public, anon, authenticated;
revoke all on function public.settle_diagnostic_question(uuid, text, bigint, text, text) from public, anon, authenticated;
revoke all on function public.reserve_diagnostic_carte(uuid, bigint, bigint) from public, anon, authenticated;
grant execute on function public.diagnostic_engage_micro(text) to service_role;
grant execute on function public.reserve_diagnostic_question(uuid, uuid, integer, text, uuid, text, text, bigint, bigint) to service_role;
grant execute on function public.settle_diagnostic_question(uuid, text, bigint, text, text) to service_role;
grant execute on function public.reserve_diagnostic_carte(uuid, bigint, bigint) to service_role;
