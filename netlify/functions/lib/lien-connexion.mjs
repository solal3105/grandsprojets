/* ============================================================================
   LIEN DE CONNEXION DEMANDÉ SUR /login/

   Le cœur de la fonction `lien-connexion`, sans réseau : la fonction lui passe
   la réservation des e-mails publics, la recherche du compte, la fabrication
   du jeton et l'envoi. La suite Playwright lui donne des doublures.

   Pourquoi ce n'est plus Supabase qui envoie le lien : son lien ouvre la
   session dès qu'on le visite, une seule fois. Le 17 novembre 2026, on a vu
   que l'antivirus de messagerie de Grenoble Alpes Métropole visite chaque lien
   reçu quelques secondes après l'arrivée du mail : il consommait le lien, et
   l'agent tombait sur « lien expiré » à chaque essai. Ici, le jeton est
   fabriqué par Supabase sans envoi (generateLink) et le lien mène à notre page
   de connexion, qui n'ouvre la session qu'au clic sur « Me connecter »
   (`lienDeConnexion`, le même que celui des invitations).

   La demande passe d'abord par la réservation des e-mails publics (règle du
   dépôt pour tout formulaire public qui écrit à l'adresse saisie) : une
   origine qui insiste est ignorée, une adresse ne reçoit qu'un nombre borné
   de liens par jour.
   ============================================================================ */

import { adresseDeRetour, lienDeConnexion } from './inviter.mjs';
import { courriel, texte, bouton, lien as lienTexte } from '../../../supabase/functions/_shared/courriel.mjs';

export const DOMAINES = ['openprojets.com', 'www.openprojets.com', 'grandsprojets.com', 'www.grandsprojets.com'];

/* Ce que la page accepte en vingt-quatre heures, compté par la base. Par
   adresse, en messages : une personne qui a perdu son lien en redemande, sans
   qu'une adresse puisse être inondée. Par origine, en demandes : un service
   entier passe souvent par la même adresse IP. */
export const LIMITS = { ip: 40, recipient: 8, total: 400 };

/** Une adresse e-mail lisible : la règle des formulaires du site. */
export const EMAIL_RE = /^[^\s@]+@[^\s@,;]+\.[a-z]{2,}$/i;

/** Le message : un bouton vers la page de connexion, et ce qu’il faut y faire, sur l’appareil où l’on veut se connecter. */
export function composerMessageConnexion({ lien, connexion }) {
  const objet = 'Votre lien de connexion à Open Projets';
  const corpsTexte = [
    'Bonjour,',
    '',
    `Ouvrez ce lien sur l’appareil où vous voulez vous connecter, puis cliquez sur « Me connecter » : ${lien}`,
    '',
    'Ce lien est personnel et vaut pour une connexion. S’il a déjà servi ou a expiré, demandez-en un autre sur '
      + `${connexion}.`,
    '',
    'Si vous n’avez pas demandé à vous connecter, vous pouvez ignorer ce message.',
    '',
    'L’équipe Open Projets',
  ].join('\n');
  const html = courriel({
    titre: 'Votre lien de connexion',
    apercu: 'Ouvrez-le sur l’appareil où vous voulez vous connecter, puis cliquez sur « Me connecter ».',
    corps: [
      texte('Bonjour,'),
      texte('Voici votre lien pour vous connecter à Open Projets. Ouvrez-le sur l’appareil où vous voulez vous connecter : sur la page qui s’ouvre, cliquez sur « Me connecter ».'),
      bouton(lien, 'Ouvrir la page de connexion'),
      texte(`Ce lien est personnel et vaut pour une connexion. S’il a déjà servi ou a expiré, demandez-en un autre sur ${lienTexte(connexion, connexion.replace(/^https?:\/\//, ''))}.`),
      texte('L’équipe Open Projets'),
    ].join('\n'),
    pied: 'Vous recevez ce message parce qu’une connexion à Open Projets a été demandée avec cette adresse. Si ce n’est pas vous, ignorez-le : personne ne peut se connecter sans ce lien.',
  });
  return { objet, texte: corpsTexte, html };
}

/**
 * Domaines où le lien peut ramener : les nôtres, plus celui du site qui sert
 * cette fonction. Le lien revient ainsi toujours au déploiement qui l'a
 * envoyé : l'aperçu d'une PR connecte sur l'aperçu, la production sur la
 * production, et une origine étrangère retombe sur le domaine principal.
 */
export function domainesDeRetour(site) {
  try {
    const hote = new URL(site).hostname;
    return DOMAINES.includes(hote) ? DOMAINES : [...DOMAINES, hote];
  } catch {
    return DOMAINES;
  }
}

/**
 * Traite une demande de lien. `suite` est la page d'où la personne venait
 * (`redirect` de /login/) : le lien l'y ramène, s'il s'agit d'un chemin de
 * notre site. Rend l'issue que la page affiche :
 *   - 'envoye'   : le message est parti ;
 *   - 'inconnu'  : aucun compte ne porte cette adresse (rien n'est envoyé) ;
 *   - 'plafond'  : trop de demandes pour cette adresse ou cette origine ;
 *   - 'invalide' : adresse illisible ;
 *   - 'echec'    : le jeton ou l'envoi a échoué.
 *
 * services : {
 *   reserver(email) -> 'reserved'|'recipient'|'ip'|'total'|'unavailable'
 *   trouverCompte(email) -> { confirme } | null
 *   fabriquerJeton(email, type) -> { jeton, type }
 *   envoyer({ a, objet, texte, html }) -> { status: 'envoye'|'echec'|'non_configure', error? }
 * }
 */
export async function demanderLienConnexion({ email, origine, site, suite }, services) {
  const adresse = String(email || '').trim().toLowerCase().slice(0, 180);
  if (!EMAIL_RE.test(adresse)) return { issue: 'invalide' };

  const reservation = await services.reserver(adresse);
  if (!['reserved', 'unavailable'].includes(reservation)) return { issue: 'plafond' };

  const compte = await services.trouverCompte(adresse);
  if (!compte) return { issue: 'inconnu' };

  const retour = adresseDeRetour(origine, domainesDeRetour(site));
  let lien;
  try {
    // Adresse jamais confirmée : son invitation n'a pas servi, on en refait une.
    lien = lienDeConnexion(retour, await services.fabriquerJeton(adresse, compte.confirme ? 'magiclink' : 'invite'), suite);
  } catch (e) {
    return { issue: 'echec', detail: `jeton : ${e?.message || e}` };
  }
  const message = composerMessageConnexion({ lien, connexion: retour });
  const envoi = await services.envoyer({ a: adresse, ...message });
  if (envoi?.status !== 'envoye') return { issue: 'echec', detail: `envoi : ${envoi?.status}${envoi?.error ? ` ${envoi.error}` : ''}` };
  return { issue: 'envoye' };
}
