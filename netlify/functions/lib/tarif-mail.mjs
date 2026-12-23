/* ============================================================================
   MESSAGE ENVOYÉ À QUI DEMANDE SON ESTIMATION PAR E-MAIL SUR L'ESTIMATEUR

   Pas de route : ce fichier est importé par `tarif-lead.mjs`. Il compose le
   message ; l'expédition est portée par le transport commun `lib/mail.mjs`.

   Le message reprend les montants que le visiteur a vus à l'écran, donne le
   lien du document d'estimation à imprimer, et dit clairement que ce n'est
   pas un devis et que cela n'engage à rien.

   L'équipe reçoit ce message en copie invisible, à l'identique : c'est à la
   fois la notification (« quelqu'un a demandé une estimation ») et ce qu'il
   faut pour rappeler en sachant ce que la personne a sous les yeux.
   ============================================================================ */

import { envoyerEmail, EXPEDITEUR_DEFAUT, EQUIPE } from './mail.mjs';
import { estimer, euros, jourDe, finDeValidite } from '../../../home-src/src/data/tarification.mjs';
import { nombre } from '../../../admin-src/src/lib/nombres.js';
import { SITE, courriel, texte, bouton, lien, encart, releve, intertitre, echapper } from '../../../supabase/functions/_shared/courriel.mjs';

/* Les noms des modules, tels que la vitrine les écrit (home-src/src/data/
   modules.js, que l'on ne peut pas importer ici : il dépend de Vue). */
export const NOMS_MODULES = {
  carte: 'Carte des projets urbains',
  travaux: 'Travaux du quotidien',
  participer: 'Signalement',
  diagnostic: 'Diagnostic terrain',
  chantiers: 'Chantiers et arrêtés',
};

const from = () => process.env.TARIF_MAIL_FROM || EXPEDITEUR_DEFAUT;

/* Les réponses du visiteur doivent tomber devant l'équipe : même liste que la
   démo salon si rien de spécifique n'est réglé. */
const replyTo = () => String(process.env.TARIF_MAIL_REPLY_TO || process.env.DEMO_MAIL_REPLY_TO || '')
  .split(',')
  .map((a) => a.trim())
  .filter(Boolean);

/* Copie invisible pour l'équipe : la variable ABSENTE donne le repli, la
   variable VIDE coupe la copie (même logique que DEMO_MAIL_BCC). */
const BCC_DEFAUT = EQUIPE;

const bcc = () => {
  const brut = process.env.TARIF_MAIL_BCC;
  const liste = brut === undefined ? BCC_DEFAUT : String(brut).split(',');
  return liste.map((a) => a.trim()).filter(Boolean);
};

/* Ce que le message rappelle : les réglages et les montants vus à l'écran.
   `prix` porte le prix mensuel de Chantiers calculé par la page, `territoire`
   la collectivité choisie ({ cle, nom }), `reponses` les réponses du parcours
   Chantiers ({ nom, usage, km, sans }), pour que les liens rouvrent la même
   estimation. */
export function resumer({ population, modules, annees, prix = {}, territoire = null, reponses = null }) {
  const e = estimer({ population, modules, annees, prix });
  const noms = e.lignes.map((l) => NOMS_MODULES[l.cle] || l.cle);
  const reglages = new URLSearchParams({ population: String(e.population), modules: e.lignes.map((l) => l.cle).join(','), annees: String(e.annees) });
  if (territoire?.cle) reglages.set('territoire', territoire.cle);
  if (reponses?.nom) reglages.set('nom', reponses.nom);
  if (reponses?.usage) reglages.set('usage', reponses.usage);
  if (reponses?.km) reglages.set('km', String(reponses.km));
  if (reponses?.sans?.length) reglages.set('sans', reponses.sans.join(','));
  const document = new URLSearchParams(reglages);
  if (territoire?.nom) document.set('collectivite', territoire.nom);
  // Le document est établi le jour de la demande : ouvert plus tard, il garde ses dates
  const etablie = jourDe();
  document.set('etablie', etablie);
  document.set('valide', finDeValidite(etablie));
  return {
    habitants: nombre(e.population),
    collectivite: territoire?.nom || '',
    modules: noms,
    annees: e.annees,
    mensuel: euros(e.mensuel),
    setup: euros(e.setup),
    total: euros(e.total),
    lien: `${SITE}/tarification?${reglages}`,
    document: `${SITE}/tarification/estimation?${document}`,
  };
}

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

function corpsTexte({ resume, telephone }) {
  return [
    `Bonjour,`,
    ``,
    `Voici l'estimation que vous avez préparée pour Open Projets :`,
    ``,
    `- ${resume.collectivite ? `${resume.collectivite}, ${resume.habitants} habitants` : `Une collectivité de ${resume.habitants} habitants`}`,
    `- ${resume.modules.length > 1 ? 'Les modules' : 'Le module'} : ${resume.modules.join(', ')}`,
    `- Un engagement de ${pluriel(resume.annees, 'an')}`,
    `- L'abonnement : ${resume.mensuel} HT par mois`,
    `- La mise en service : ${resume.setup} HT, une seule fois`,
    `- Le total sur ${pluriel(resume.annees, 'an')} : ${resume.total} HT, mise en service comprise`,
    ``,
    `Cette estimation n'est pas un devis et ne vous engage pas. Un devis vous`,
    `sera adressé après un échange sur votre besoin.`,
    ``,
    `Le document d'estimation, à imprimer ou enregistrer en PDF :`,
    resume.document,
    ``,
    `Pour en parler, répondez simplement à ce message.`,
    telephone ? `Vous nous avez laissé le ${telephone} : nous vous y appellerons si c'est plus simple.` : null,
    ``,
    `Modifier votre estimation : ${resume.lien}`,
    ``,
    `CE QUE FAIT OPEN PROJETS`,
    ``,
    `Open Projets est la carte interactive qu'une collectivité déploie pour`,
    `informer ses habitants : les projets d'aménagement et les chantiers sur`,
    `une carte publique à ses couleurs, que chacun consulte sans compte. Des`,
    `modules la complètent : travaux du quotidien, signalement, diagnostic`,
    `terrain, chantiers et arrêtés.`,
    ``,
    `Les modules : ${SITE}/#modules`,
    ``,
    `--`,
    `Vous recevez ce message parce que vous avez demandé votre estimation sur`,
    `openprojets.com. Répondez simplement à ce message pour ne plus être`,
    `contacté.`,
  ].filter((l) => l !== null).join('\n');
}

function corpsHtml({ resume, telephone }) {
  const fort = (t) => `<strong>${echapper(t)}</strong>`;
  return courriel({
    titre: 'Votre estimation',
    apercu: `${resume.total} HT sur ${pluriel(resume.annees, 'an')}, mise en service comprise. Ce n'est pas un devis.`,
    corps: [
      texte('Bonjour,'),
      texte('Voici l\'estimation que vous avez préparée pour Open Projets.'),
      releve([
        ['Collectivité', resume.collectivite
          ? `${echapper(resume.collectivite)}, ${echapper(resume.habitants)} habitants`
          : `${echapper(resume.habitants)} habitants`],
        [resume.modules.length > 1 ? 'Modules' : 'Module', echapper(resume.modules.join(', '))],
        ['Engagement', pluriel(resume.annees, 'an')],
        ['Abonnement', `${echapper(resume.mensuel)} HT par mois`],
        ['Mise en service', `${echapper(resume.setup)} HT, une seule fois`],
        [`Total sur ${pluriel(resume.annees, 'an')}`, `${echapper(resume.total)} HT`],
      ], { total: true }),
      encart(`${fort("Cette estimation n'est pas un devis et ne vous engage pas.")} Un devis vous sera adressé après un échange sur votre besoin.`),
      bouton(resume.document, 'Voir le document d\'estimation'),
      texte(`Le document s'imprime ou s'enregistre en PDF. Vous pouvez aussi ${lien(resume.lien, 'modifier votre estimation')}.`),
      texte(`Pour en parler, répondez simplement à ce message.${telephone ? ` Vous nous avez laissé le ${fort(telephone)} : nous vous y appellerons si c'est plus simple.` : ''}`),
      intertitre('Ce que fait Open Projets'),
      texte('Open Projets est la carte interactive qu\'une collectivité déploie pour informer ses habitants : les projets d\'aménagement et les chantiers sur une carte publique à ses couleurs, que chacun consulte sans compte. Des modules la complètent : travaux du quotidien, signalement, diagnostic terrain, chantiers et arrêtés.'),
      texte(lien(`${SITE}/#modules`, 'Découvrir les modules')),
    ].join('\n'),
    pied: 'Vous recevez ce message parce que vous avez demandé votre estimation sur openprojets.com. Répondez simplement à ce message pour ne plus être contacté.',
  });
}

/**
 * Expédie le message au demandeur, l'équipe en copie invisible. Ne lève
 * jamais : rend l'état à consigner.
 * @returns {Promise<{ status: 'envoye'|'echec'|'non_configure', error?: string }>}
 */
export async function envoyerMessageTarif({ email, telephone, population, modules, annees, prix, territoire, reponses }) {
  const resume = resumer({ population, modules, annees, prix, territoire, reponses });
  if (!resume.modules.length) return { status: 'echec', error: 'aucun module retenu' };
  const donnees = { resume, telephone: String(telephone || '').trim() };
  const resultat = await envoyerEmail({
    to: email,
    subject: 'Votre estimation Open Projets',
    text: corpsTexte(donnees),
    html: corpsHtml(donnees),
    from: from(),
    replyTo: replyTo(),
    bcc: bcc(),
  });
  if (resultat.status === 'envoye') {
    console.log(`[tarif-mail] message envoyé (${resume.habitants} habitants, ${resume.modules.length} module(s), ${bcc().length} copie(s) interne(s))`);
  }
  return resultat;
}
