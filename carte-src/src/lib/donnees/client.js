/* Le client Supabase de tout le site : celui de modules/auth.js, chargé par la
 * page avant l'application. Il tient la session commune à la carte, à la
 * connexion et à l'administration, et c'est lui que le SSO Phaos ouvre dans
 * son cadre. Absent (script bloqué), toute lecture échoue proprement. */
export function client() {
  const c = window.__supabaseClient
  if (!c) throw new Error('Le client Supabase n\'est pas chargé')
  return c
}
