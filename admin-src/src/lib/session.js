/* La session d'Open Projets, commune à la carte, aux fiches, aux pages de
 * compte et à l'administration : un seul client Supabase, gardé dans le
 * navigateur sous la même clé partout. supabase-js renouvelle lui-même le
 * jeton, y compris au retour sur un onglet resté en arrière-plan
 * (autoRefreshToken) ; une session qui ne se renouvelle plus se ferme, et
 * chaque écran le suit par onAuthStateChange. La carte le lit par l'alias
 * `@admin/session.js`. */
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../../../netlify/lib/supabase-public.mjs'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storageKey: 'grandsprojets-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

// Le même client depuis la console du navigateur, et pour les essais à compte réel
window.__supabaseClient = supabase
