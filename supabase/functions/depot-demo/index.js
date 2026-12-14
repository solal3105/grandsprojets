// Fonction Supabase depot-demo : voir depot.mjs. Déployée sans vérification de
// session (verify_jwt false) : elle reconnaît l'appel à son jeton de dépôt.
import { deposer } from './depot.mjs';

Deno.serve((req) => deposer(req, {
  base: Deno.env.get('SUPABASE_URL'),
  cle: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
}));
