-- Essai public de l'assistant du Diagnostic terrain (/diagnostic/essai/).
--
-- Un visiteur essaie l'assistant sans compte. Le relais (/api/diagnostic/*) le
-- reconnaît à un témoin qu'il a signé, et la base tient son crédit : un petit
-- crédit sans adresse, un crédit plus grand une fois son adresse e-mail
-- confirmée (les montants sont passés par le relais, ESSAI dans
-- netlify/functions/lib/essai-diagnostic.mjs). Une question part tant que le
-- crédit n'est pas épuisé, et sa réponse s'affiche même si elle le dépasse :
-- elle reste bornée par sa réserve, comme toute question. Les questions d'essai
-- sont celles d'un espace à part, « essai-diagnostic », dont l'enveloppe du jour
-- plafonne l'essai entier.
--
-- Un visiteur sans adresse, absent depuis trente jours, est effacé (ses
-- questions restent, sans lui) ; l'empreinte de l'origine d'un visiteur ne
-- sert qu'à compter les essais ouverts depuis un même réseau, elle est
-- effacée au bout de trente jours. La table porte des adresses e-mail : aucune
-- lecture ni écriture par l'API, le relais seul (clé de service).

create table public.diagnostic_essais (
  id uuid primary key default gen_random_uuid(),
  origine text check (origine ~ '^[0-9a-f]{24}$'),
  email text check (char_length(email) <= 180 and email = lower(email)),
  email_confirme_at timestamptz,
  created_at timestamptz not null default now(),
  vu_at timestamptz not null default now(),
  check (email_confirme_at is null or email is not null)
);
comment on table public.diagnostic_essais is
  'Visiteurs de l''essai public de l''assistant du Diagnostic terrain. Écrits et lus par le relais seul (clé de service).';
create unique index diagnostic_essais_email on public.diagnostic_essais (email) where email_confirme_at is not null;
create index diagnostic_essais_origine on public.diagnostic_essais (origine, created_at desc);

alter table public.diagnostic_essais enable row level security;
revoke all on public.diagnostic_essais from anon, authenticated;
grant all on public.diagnostic_essais to service_role;

alter table public.diagnostic_questions
  add column essai_id uuid references public.diagnostic_essais(id) on delete set null;
create index diagnostic_questions_essai on public.diagnostic_questions (essai_id) where essai_id is not null;

-- Ouvre l'essai d'un visiteur. Rend son identifiant, ou null quand la même
-- origine en a déjà ouvert `p_max_origine` dans les vingt-quatre heures.
create function public.commencer_essai_diagnostic(p_origine text, p_max_origine integer)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid;
begin
  if p_max_origine <= 0 then raise exception 'Plafond invalide'; end if;
  perform pg_advisory_xact_lock(hashtextextended('diagnostic-essais:' || p_origine, 0));
  delete from public.diagnostic_essais where email_confirme_at is null and vu_at < now() - interval '30 days';
  update public.diagnostic_essais set origine = null where origine is not null and created_at < now() - interval '30 days';
  if (select count(*) from public.diagnostic_essais
       where origine = p_origine and created_at > now() - interval '24 hours') >= p_max_origine then
    return null;
  end if;
  insert into public.diagnostic_essais (origine) values (p_origine) returning id into v_id;
  return v_id;
end $$;

-- Ce qu'un visiteur a engagé depuis le début de son essai : le coût réglé de
-- chaque question, sa réserve tant qu'elle ne l'est pas, et ses cartes.
create function public.diagnostic_essai_engage_micro(p_essai uuid)
returns bigint language sql stable security invoker set search_path = '' as $$
  select coalesce(sum(coalesce(cost_micro, reserved_micro) + carte_cost_micro), 0)::bigint
    from public.diagnostic_questions
   where essai_id = p_essai
$$;

-- Confirme l'adresse d'un visiteur. Une adresse déjà confirmée par un autre
-- visiteur n'ouvre pas un second crédit : la fonction rend alors ce visiteur-là,
-- que le relais reprend. Rend null si le visiteur est inconnu ou a déjà
-- confirmé une autre adresse.
create function public.confirmer_essai_diagnostic(p_essai uuid, p_email text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  v_email text := lower(trim(p_email));
  v_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('diagnostic-essais-email:' || v_email, 0));
  select id into v_id from public.diagnostic_essais where email = v_email and email_confirme_at is not null;
  if v_id is not null then return v_id; end if;
  update public.diagnostic_essais set email = v_email, email_confirme_at = now(), vu_at = now()
   where id = p_essai and email_confirme_at is null
  returning id into v_id;
  return v_id;
end $$;

-- La réservation d'une question prend désormais le crédit d'un visiteur de
-- l'essai (`p_essai`, `p_limit_essai`) : une question d'essai part tant que ce
-- qu'il a engagé reste sous son crédit, puis l'enveloppe du jour de l'espace
-- décide comme pour toute question. Rend « credit » quand le crédit est épuisé.
drop function public.reserve_diagnostic_question(uuid, uuid, integer, text, uuid, text, text, bigint, bigint);
create function public.reserve_diagnostic_question(
  p_id uuid, p_conversation uuid, p_tour integer, p_ville text, p_user uuid,
  p_question text, p_territoire text, p_reserve bigint, p_limit bigint,
  p_essai uuid default null, p_limit_essai bigint default null
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_engage bigint;
  v_essai bigint;
begin
  if p_reserve <= 0 or p_limit <= 0 then raise exception 'Réservation invalide'; end if;
  if p_essai is not null and coalesce(p_limit_essai, 0) <= 0 then raise exception 'Crédit d''essai invalide'; end if;
  perform pg_advisory_xact_lock(hashtextextended('diagnostic-questions:' || p_ville, 0));
  update public.diagnostic_questions
     set status = 'expired', cost_micro = reserved_micro, finished_at = now()
   where ville = p_ville and status = 'running' and created_at < now() - interval '20 minutes';
  if p_essai is not null then
    v_essai := public.diagnostic_essai_engage_micro(p_essai);
    if v_essai >= p_limit_essai then
      return jsonb_build_object('status', 'credit', 'engage_micro', v_essai, 'limit_micro', p_limit_essai);
    end if;
    update public.diagnostic_essais set vu_at = now() where id = p_essai;
  end if;
  v_engage := public.diagnostic_engage_micro(p_ville);
  if v_engage + p_reserve > p_limit then
    return jsonb_build_object('status', 'budget', 'engage_micro', v_engage, 'limit_micro', p_limit);
  end if;
  insert into public.diagnostic_questions (id, ville, conversation_id, tour, user_id, question, territoire, reserved_micro, essai_id)
  values (p_id, p_ville, p_conversation, p_tour, p_user, p_question, p_territoire, p_reserve, p_essai);
  return jsonb_build_object('status', 'reserved', 'engage_micro', v_engage + p_reserve, 'limit_micro', p_limit);
end $$;

revoke all on function public.commencer_essai_diagnostic(text, integer) from public, anon, authenticated;
revoke all on function public.diagnostic_essai_engage_micro(uuid) from public, anon, authenticated;
revoke all on function public.confirmer_essai_diagnostic(uuid, text) from public, anon, authenticated;
revoke all on function public.reserve_diagnostic_question(uuid, uuid, integer, text, uuid, text, text, bigint, bigint, uuid, bigint) from public, anon, authenticated;
grant execute on function public.commencer_essai_diagnostic(text, integer) to service_role;
grant execute on function public.diagnostic_essai_engage_micro(uuid) to service_role;
grant execute on function public.confirmer_essai_diagnostic(uuid, text) to service_role;
grant execute on function public.reserve_diagnostic_question(uuid, uuid, integer, text, uuid, text, text, bigint, bigint, uuid, bigint) to service_role;
