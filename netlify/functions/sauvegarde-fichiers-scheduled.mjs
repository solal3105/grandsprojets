/* ============================================================================
   FONCTION SAUVEGARDE-FICHIERS-SCHEDULED - planifiée chaque heure (pas de route)

   Copie les fichiers du stockage Supabase (pièces des clients, photos, actes) chez
   un autre hébergeur : Netlify Blobs, à Francfort. Chaque passage copie ce qui
   manque tant qu'il en a le temps, le suivant reprend le reste. Une fois par jour,
   il relit une copie au hasard, vide la corbeille de ce qui y est depuis trente
   jours, et prévient Solal si quelque chose ne va pas.

   Restaurer : une ligne dans public.fichiers_restaurations (compartiment, et début
   du chemin si on n'en veut qu'une partie), lue au passage suivant. Ce qui est à
   copier, à remettre ou à effacer se décide dans lib/sauvegarde-fichiers.mjs.
   ============================================================================ */

import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { envoyerAlerte } from './lib/alerte.mjs';
import { hasServiceKey, storageDownload, storageUpload, svcRpc, svcSelect, svcUpdate } from './lib/supabase-service.mjs';
import {
  ETAT_NEUF, aRemettre, cleDe, comparer, compartimentsVides, constatsDeSauvegarde, controleAuPassage, lireCle,
} from './lib/sauvegarde-fichiers.mjs';

/** Sans région, Netlify garderait les copies aux États-Unis. */
const depotNetlify = () => getStore({ name: 'sauvegarde-fichiers', region: 'eu-central-1', consistency: 'strong' });

/** Où la sauvegarde note la corbeille et son dernier contrôle, à côté des copies. */
const CLE_ETAT = 'etat';

/** Une fonction planifiée est coupée à trente secondes : on n'entame plus rien après
 *  quinze, et un fichier en cours a le reste pour finir. */
const TEMPS_DE_COPIE = 15_000;
const DELAI_FICHIER = 12_000;

/** Fichiers traités ensemble. Le plus gros pèse 37 Mo, la fonction a un gigaoctet. */
const EN_PARALLELE = 8;

const empreinte = (octets) => createHash('sha256').update(octets).digest('hex');
const cheminUrl = (nom) => nom.split('/').map(encodeURIComponent).join('/');

/** Applique `geste` à chaque élément, plusieurs à la fois, jusqu'à l'heure dite. Rend ceux qui ont réussi. */
async function tantQuOnPeut(elements, jusqua, geste) {
  const faits = [];
  const file = [...elements];
  await Promise.all(Array.from({ length: EN_PARALLELE }, async () => {
    while (file.length && Date.now() < jusqua) {
      const element = file.shift();
      try {
        await geste(element);
        faits.push(element);
      } catch (e) {
        console.error(`[sauvegarde-fichiers] ${element.compartiment}/${element.nom} ::`, e.message);
      }
    }
  }));
  return faits;
}

async function copier(depot, fichier) {
  const { bytes } = await storageDownload(fichier.compartiment, cheminUrl(fichier.nom), { delai: DELAI_FICHIER });
  if (bytes.length !== fichier.octets) throw new Error(`${bytes.length} octets lus, ${fichier.octets} attendus`);
  await depot.set(cleDe(fichier), new Blob([bytes]), { metadata: { sha256: empreinte(bytes), type: fichier.type } });
}

/** Une copie relue et vérifiée, prête à repartir. */
async function relire(depot, cle) {
  const copie = await depot.getWithMetadata(cle, { type: 'arrayBuffer' });
  if (!copie) throw new Error(`la copie ${cle} est introuvable`);
  const octets = Buffer.from(copie.data);
  if (empreinte(octets) !== copie.metadata.sha256) throw new Error(`la copie ${cle} n'a plus le contenu enregistré`);
  return { octets, type: copie.metadata.type };
}

async function remettre(depot, copie) {
  const { octets, type } = await relire(depot, cleDe(copie));
  await storageUpload(copie.compartiment, cheminUrl(copie.nom), octets, type, { delai: DELAI_FICHIER, remplacer: false });
}

/** Traite les demandes de restauration en attente, la plus ancienne d'abord. */
async function restaurer(depot, fichiers, copies, jusqua) {
  const demandes = await svcSelect('fichiers_restaurations', { select: '*', faite_le: 'is.null', order: 'id' });
  for (const demande of demandes) {
    const manquants = aRemettre(demande, fichiers, copies);
    const remis = await tantQuOnPeut(manquants, jusqua, (copie) => remettre(depot, copie));
    await svcUpdate('fichiers_restaurations', { id: `eq.${demande.id}` }, {
      fichiers: demande.fichiers + remis.length,
      ...(remis.length === manquants.length ? { faite_le: new Date().toISOString() } : {}),
    }, { returning: false });
    console.log(`[sauvegarde-fichiers] restauration ${demande.id} : ${remis.length} fichier(s) remis sur ${manquants.length}`);
  }
}

/** Le contrôle du jour : la corbeille, une copie relue au hasard, et le courriel s'il y a de quoi. */
async function controler({ depot, etat, fichiers, copies, aEffacer, reste, maintenant }) {
  for (const cle of aEffacer) {
    await depot.delete(cle);
    delete etat.corbeille[cle];
  }
  const relisibles = copies.filter((cle) => lireCle(cle) && !aEffacer.includes(cle));
  const essai = relisibles.length
    ? await relire(depot, relisibles[Math.floor(Math.random() * relisibles.length)]).then(() => ({ ok: true }), (e) => ({ ok: false, raison: e.message }))
    : { ok: true };
  etat.dernierControle = new Date(maintenant).toISOString();
  const constats = constatsDeSauvegarde({ etat, reste, vides: compartimentsVides(fichiers, copies), essai, maintenant });
  if (constats.length) await prevenir(constats);
}

const prevenir = (constats) => envoyerAlerte({
  titre: 'La sauvegarde des fichiers a un problème',
  constats,
  suite: 'Les fichiers des clients restent en ligne. Ouvrez le journal de la fonction sauvegarde-fichiers-scheduled pour voir ce qui l\'arrête.',
  action: { lien: 'https://app.netlify.com/projects/grandsprojets/logs/functions/sauvegarde-fichiers-scheduled', libelle: 'Ouvrir le journal' },
});

export async function sauvegarder(depot = depotNetlify(), maintenant = Date.now()) {
  if (!hasServiceKey()) return null;
  const jusqua = Date.now() + TEMPS_DE_COPIE;
  const [fichiers, { blobs }, garde] = await Promise.all([
    svcRpc('fichiers_a_sauvegarder', {}), depot.list(), depot.get(CLE_ETAT, { type: 'json' }),
  ]);
  const copies = blobs.map((b) => b.key);
  const { aCopier, corbeille, aEffacer } = comparer(fichiers, copies, garde?.corbeille ?? {}, maintenant);

  await restaurer(depot, fichiers, copies, jusqua);
  const copiees = await tantQuOnPeut(aCopier, jusqua, (fichier) => copier(depot, fichier));
  const reste = aCopier.length - copiees.length;

  const etat = {
    ...ETAT_NEUF, ...garde, corbeille,
    enRetardDepuis: reste ? garde?.enRetardDepuis ?? new Date(maintenant).toISOString() : null,
  };
  if (controleAuPassage(etat, maintenant)) await controler({ depot, etat, fichiers, copies, aEffacer, reste, maintenant });
  await depot.setJSON(CLE_ETAT, etat);
  console.log(`[sauvegarde-fichiers] ${copiees.length} copié(s), ${reste} en attente, ${Object.keys(etat.corbeille).length} à la corbeille`);
  return { copies: copiees.length, reste, corbeille: Object.keys(etat.corbeille).length };
}

export default async () => {
  await sauvegarder();
};

export const config = { schedule: '7 * * * *' };
