/* ============================================================================
   FONCTION LIEN-COURT - route /api/lien-court (POST)

   Enregistre une adresse courte openprojets.com/l/{code} demandée depuis la
   page /lien, et rend l'adresse à copier.

   Deux garde-fous, parce que la page n'est pas protégée par un compte :
   la cible doit être une de nos pages (sans quoi notre domaine servirait de
   redirection vers n'importe où), et la création est plafonnée sur une courte
   fenêtre pour qu'un script ne remplisse pas la table.

   Un code déjà pris est refusé, sauf s'il pointe déjà exactement là : dans ce
   cas la même adresse est rendue, ce qui permet de refaire le même lien sans
   se poser de question.
   ============================================================================ */

import { validerCible, CODE_VALIDE } from '../../home-src/src/lib/utm.mjs';
import { FORMULAIRE_CORS, jsonResp } from './lib/http.mjs';
import { hasServiceKey, svcSelect, svcCount, svcInsert } from './lib/supabase-service.mjs';

const SITE = 'https://openprojets.com';

// Les débuts d'adresse déjà pris par le site : une adresse courte ne doit
// jamais masquer une page existante.
const CODES_RESERVES = new Set([
  'admin', 'api', 'aide', 'assets', 'carte', 'cartes', 'chantiers', 'confidentialite',
  'demo', 'diagnostic', 'fiche', 'helios', 'img', 'lien', 'login', 'logout', 'mentions-legales',
  'participer', 'ph', 'ressources', 'tarification', 'travaux', 'ville',
]);

// Au-delà, on suppose un script plutôt qu'une équipe commerciale.
const MAX_CREATIONS = 40;
const FENETRE_MINUTES = 10;

const json = (status, body) => jsonResp(status, body, FORMULAIRE_CORS);

/** Le lien déjà enregistré sous ce code, s'il existe. */
async function lienExistant(code) {
  const rows = await svcSelect('share_links', { select: 'code,target_url', code: `eq.${code}` }).catch(() => []);
  return rows[0] || null;
}

/** Combien d'adresses courtes viennent d'être créées ? */
async function creationsRecentes() {
  const depuis = new Date(Date.now() - FENETRE_MINUTES * 60_000).toISOString();
  return svcCount('share_links', { select: 'code', created_at: `gte.${depuis}` });
}

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: FORMULAIRE_CORS });
  if (req.method !== 'POST') return json(405, { error: 'Méthode non autorisée' });

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'Requête illisible' });
  }

  const code = String(body?.code || '').trim().toLowerCase();
  if (!CODE_VALIDE.test(code)) {
    return json(400, { error: 'La fin de l’adresse doit faire deux caractères au moins, en minuscules, sans accent ni espace.' });
  }
  if (CODES_RESERVES.has(code)) {
    return json(409, { error: 'Cette fin d’adresse est déjà celle d’une page du site. Choisissez-en une autre.' });
  }

  // validerCible, pas analyserCible : la cible arrive déjà marquée et ses
  // marqueurs doivent arriver intacts au bout de la redirection.
  const { url: cible, erreur } = validerCible(body?.target_url);
  if (!cible) return json(400, { error: erreur || 'Le lien à raccourcir manque.' });

  if (!hasServiceKey()) {
    return json(503, { error: 'Les adresses courtes ne sont pas configurées sur ce serveur.' });
  }

  const deja = await lienExistant(code);
  if (deja) {
    if (deja.target_url === cible.toString()) return json(200, { url: `${SITE}/l/${code}`, code, existant: true });
    return json(409, { error: 'Cette fin d’adresse mène déjà ailleurs. Choisissez-en une autre.' });
  }

  if (await creationsRecentes() >= MAX_CREATIONS) {
    return json(429, { error: 'Trop d’adresses courtes viennent d’être créées. Réessayez dans quelques minutes.' });
  }

  try {
    await svcInsert('share_links', {
      code,
      target_url: cible.toString(),
      label: String(body?.label || '').trim().slice(0, 120) || null,
      author: String(body?.author || '').trim().slice(0, 80) || null,
    }, { returning: false });
  } catch (e) {
    // 23505 : deux demandes simultanées sur le même code.
    const conflit = / 409 ::|23505/.test(e.message);
    return json(conflit ? 409 : 502, {
      error: conflit
        ? 'Cette fin d’adresse vient d’être prise. Choisissez-en une autre.'
        : 'L’adresse courte n’a pas pu être enregistrée.',
    });
  }

  return json(201, { url: `${SITE}/l/${code}`, code });
};

export const config = { path: '/api/lien-court' };
