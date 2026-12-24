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

/**
 * Ferme la session, celle de l'administration, de la carte et de /logout/.
 * Elle quitte toujours cet appareil : sur un poste partagé, la personne
 * suivante ne doit jamais retrouver la session. supabase-js la garde quand
 * le serveur ne répond pas (portée `global`, celle par défaut) : elle est
 * alors retirée de l'appareil seul. Rend true si le serveur l'a fermée
 * aussi, false s'il n'a pas répondu (elle reste peut-être ouverte sur les
 * autres appareils du compte).
 */
export async function fermerSession() {
  const { error } = await supabase.auth.signOut().catch((e) => ({ error: e }))
  const fermee = !error || error.name === 'AuthSessionMissingError'
  if (!fermee) await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
  // Poste partagé : sans ce reset, la session suivante serait attribuée au compte qui vient de partir
  window.OPAnalytics?.reset?.()
  return fermee
}
