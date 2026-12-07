/* ============================================================================
   MESSAGE ENVOYÉ AU VISITEUR QUI LAISSE SON ADRESSE (démo salon)

   Pas de route : ce fichier est importé par `demo-lead.mjs`. Il ne fait rien
   d'autre que composer le message ; l'expédition (Resend/Brevo) est portée par
   le transport commun `lib/mail.mjs`.
   ============================================================================ */

import { envoyerEmail, EXPEDITEUR_DEFAUT, EQUIPE } from './mail.mjs';
import { courriel, texte, bouton, echapper, COULEURS } from '../../../supabase/functions/_shared/courriel.mjs';
import { deLaCommune } from '../../../admin-src/src/lib/texte.js';

const from = () => process.env.DEMO_MAIL_FROM || EXPEDITEUR_DEFAUT;

/* `DEMO_MAIL_REPLY_TO` accepte plusieurs adresses séparées par des virgules.
   Le message invite le visiteur à répondre pour ne plus être contacté : cette
   réponse doit tomber devant toute l'équipe, pas dans une boîte que personne ne
   relève ce jour-là. Le domaine d'expédition n'a pas d'enregistrement MX, donc
   sans cette liste la sortie d'opposition promise n'aboutit nulle part. */
const replyTo = () => String(process.env.DEMO_MAIL_REPLY_TO || '')
  .split(',')
  .map((a) => a.trim())
  .filter(Boolean);

/* Copie interne de chaque carte envoyée à un visiteur.

   COPIE INVISIBLE, jamais en clair : mises en `to` ou en `cc`, ces quatre
   adresses partiraient chez chaque visiteur de salon, qui verrait le carnet
   d'adresses de l'équipe dans son message. Le visiteur ne doit voir que la
   sienne.

   Ce n'est pas une notification résumée mais le message EXACT reçu par le
   visiteur : c'est ce qui permet de rappeler en sachant ce qu'il a sous les
   yeux, lien compris.

   Le code de service tapé dans le champ de l'adresse (`PORTE_DE_SERVICE` dans
   carte-src/src/composables/demo/adresse.js) n'atteint jamais cette fonction : il ouvre l'espace sans
   appeler /api/demo-lead, donc sans lead ni message. Aucune copie n'en part,
   par construction et non par filtre.

   `DEMO_MAIL_BCC` permet de changer la liste sans redéploiement. La variable
   ABSENTE donne le repli ci-dessous, pour que la copie parte même sans
   configuration ; la variable VIDE coupe la copie. Sans cette distinction, il
   n'y aurait aucun moyen de la désactiver autrement qu'en touchant au code. */
const BCC_DEFAUT = [...EQUIPE, 'solal.gendrin@gmail.com'];

const bcc = () => {
  const brut = process.env.DEMO_MAIL_BCC;
  const liste = brut === undefined ? BCC_DEFAUT : String(brut).split(',');
  return liste.map((a) => a.trim()).filter(Boolean);
};

/* ─── Le message ───────────────────────────────────────────────────────────

   Court, dans cet ordre : le lien promis, ce qu'est vraiment cette carte, ce
   que fait une collectivité avec Open Projets, puis une invitation à répondre.

   Le deuxième point n'est pas négociable : la carte a été fabriquée sans la
   commune, à partir de sources publiques. Le message le dit franchement, sinon
   un élu qui y trouve une erreur nous l'imputera. Texte validé par Solal le
   21/10/2026 ; la relance personnelle, deux jours ouvrés plus tard, est dans
   `demo-relance.mjs`. */

// « de Saint-Genis-Laval », « du Mans », « d’Annecy » : la préposition et le nom, à part pour le mettre en gras
const deLaCommuneOuLaVotre = (communeNom) => (communeNom ? deLaCommune(communeNom) : ['de ', 'votre commune']);

function sujet(communeNom) {
  return `La carte des projets ${deLaCommuneOuLaVotre(communeNom).join('')}`;
}

const phraseCompte = (projectsCount) => (Number.isFinite(projectsCount) && projectsCount > 0
  ? ` ${projectsCount} projets y figurent.`
  : '');

const SOURCES = 'Elle a été construite en quelques minutes à partir des seules sources publiques : '
  + 'le site de la mairie, la presse locale et les avis de marchés. Elle est donc incomplète, '
  + 'et c\'est normal : ce qui n\'est pas publié en ligne n\'y figure pas.';
const OFFRE = 'Une collectivité qui utilise Open Projets y publie elle-même ses projets et ses chantiers, '
  + 'à ses couleurs. Une question, ou une erreur repérée sur la carte ? Répondez simplement à ce '
  + 'message, nous lisons tout.';
const PIED = 'Vous recevez ce message parce que vous avez demandé le lien de cette carte sur '
  + 'openprojets.com. Répondez « stop » pour ne plus être contacté.';

function corpsTexte({ communeNom, spaceUrl, projectsCount }) {
  return [
    'Bonjour,',
    '',
    `Voici la carte des projets ${deLaCommuneOuLaVotre(communeNom).join('')}, générée tout à l'heure sur notre site.${phraseCompte(projectsCount)}`,
    '',
    spaceUrl,
    '',
    SOURCES,
    '',
    OFFRE,
    '',
    'L\'équipe Open Projets',
    '',
    '--',
    PIED,
  ].join('\n');
}

/* L'image de la carte (`imageCarte`, servie par demo-apercu.mjs), quand elle
   a pu être rendue avant l'envoi : un lien vers la carte, puis le crédit de
   son fond, le Plan IGN, que sa licence demande. */
function imageDeLaCarte(imageCarte, spaceUrl, communeNom) {
  const c = COULEURS.clair;
  return `<a href="${echapper(spaceUrl)}" style="display:block;margin:4px 0 8px;text-decoration:none;"><img src="${echapper(imageCarte)}" width="480" alt="${echapper(sujet(communeNom))}" class="op-filet" style="display:block;width:100%;max-width:480px;height:auto;border:1px solid ${c.filet};border-radius:12px;"></a>
${texte(`<span class="op-muet" style="font-size:12px;line-height:1.4;color:${c.encreMuette};">Fond de carte : IGN, Plan IGN</span>`)}`;
}

function corpsHtml({ communeNom, spaceUrl, projectsCount, imageCarte }) {
  const [de, nom] = deLaCommuneOuLaVotre(communeNom);
  return courriel({
    module: 'carte',
    titre: sujet(communeNom),
    apercu: `Générée tout à l'heure sur notre site.${phraseCompte(projectsCount)}`,
    corps: [
      texte('Bonjour,'),
      texte(`Voici la carte des projets ${de}<strong>${echapper(nom)}</strong>, générée tout à l'heure sur notre site.${phraseCompte(projectsCount)}`),
      ...(imageCarte ? [imageDeLaCarte(imageCarte, spaceUrl, communeNom)] : []),
      bouton(spaceUrl, 'Ouvrir la carte'),
      texte(echapper(SOURCES)),
      texte(echapper(OFFRE)),
      texte('L\'équipe Open Projets'),
    ].join('\n'),
    pied: PIED,
  });
}

/* ─── Expédition ─── */

/**
 * Expédie le message au visiteur. Ne lève jamais : rend l'état à consigner.
 * `imageCarte` : l'adresse de l'image de la carte, quand elle existe.
 * @returns {Promise<{ status: 'envoye'|'echec'|'non_configure', error?: string }>}
 */
export async function envoyerMessageDemo({ email, communeNom, spaceUrl, projectsCount, imageCarte = null }) {
  if (!spaceUrl) return { status: 'echec', error: 'aucune adresse d espace a envoyer' };

  const donnees = { communeNom, spaceUrl, projectsCount, imageCarte };
  const resultat = await envoyerEmail({
    to: email,
    subject: sujet(communeNom),
    text: corpsTexte(donnees),
    html: corpsHtml(donnees),
    from: from(),
    replyTo: replyTo(),
    bcc: bcc(),
  });
  if (resultat.status === 'envoye') {
    console.log(`[demo-mail] message envoyé pour ${communeNom || 'commune inconnue'} (${bcc().length} copie(s) interne(s))`);
  }
  return resultat;
}
