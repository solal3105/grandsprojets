// TEMPORAIRE : mesure ce que Netlify transmet de l'origine d'un appel. Rend à l'appelant sa seule adresse.
export default async (req, context) => Response.json({
  methode: req.method,
  contextIp: context?.ip ?? null,
  clientConnection: req.headers.get('x-nf-client-connection-ip'),
  forwardedFor: req.headers.get('x-forwarded-for'),
}, { headers: { 'Cache-Control': 'no-store' } });
export const config = { path: '/api/essai-origine' };
