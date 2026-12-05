/**
 * netlify/lib/supabase-public.mjs
 *
 * L'adresse du projet Supabase et sa clé publique, écrites une seule fois pour
 * tout ce qui lit la base sans compte : fonctions serveur, edge functions (Deno)
 * et pages (par Vite). La clé est publique : les règles RLS protègent les
 * données. Aucun accès à l'environnement ici, pour que Deno et le navigateur
 * puissent l'importer.
 */

export const SUPABASE_URL = 'https://wqqsuybmyqemhojsamgq.supabase.co';

export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndxcXN1eWJteXFlbWhvanNhbWdxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzAxNDYzMDQsImV4cCI6MjA0NTcyMjMwNH0.OpsuMB9GfVip2BjlrERFA_CpCOLsjNGn-ifhqwiqLl0';

/** Les en-têtes d'une lecture PostgREST avec la clé publique. */
export const ANON_HEADERS = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  Accept: 'application/json',
};
