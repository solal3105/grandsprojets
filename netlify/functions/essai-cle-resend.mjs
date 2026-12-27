/* TEMPORAIRE, pour l'aperçu de cette demande seulement : la clé Resend du site sait-elle relire un
   message ? 404 = oui (message inconnu), 401 = clé d'envoi seul. Ne rend que le code de Resend. */
export default async () => {
  if (!process.env.RESEND_API_KEY) return Response.json({ cle: false });
  const r = await fetch('https://api.resend.com/emails/00000000-0000-4000-8000-000000000000', {
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
  });
  return Response.json({ cle: true, status: r.status });
};
export const config = { path: '/api/essai-cle-resend' };
