/* Le client Supabase de tout le site, celui de la session commune
 * (@admin/session.js) : la carte, la connexion et l'administration partagent
 * la même session, et c'est lui que le SSO Phaos ouvre dans son cadre. */
import { supabase } from '@admin/session.js'

export const client = () => supabase
