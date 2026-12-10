/* ============================================================================
   FONCTION DEMO-REPRISE-SCHEDULED - planifiée chaque minute (pas de route)

   Poursuit les générations de démo dont la page s'est fermée en route : la
   règle est dans `lib/demo/relais.mjs`. Ce fichier ne fait que lire les
   brouillons, ouvrir la phase de chacun et le noter au journal.
   ============================================================================ */

import { patchRun } from './lib/demo/base.mjs';
import { SUITE_DU_BROUILLON, REPRISE_DU_VERROU } from './lib/demo/phases.mjs';
import { adresseDuRelais, generationsSansPage, relayer } from './lib/demo/relais.mjs';
import { hasServiceKey, svcSelect } from './lib/supabase-service.mjs';

const STATUTS = [...Object.keys(SUITE_DU_BROUILLON), ...Object.keys(REPRISE_DU_VERROU)];

export async function reprendreLesGenerations(origine = process.env.URL, maintenant = Date.now()) {
  if (!hasServiceKey() || !origine) return [];
  // Le brouillon pèse des centaines de kilo-octets : on n'en lit que l'heure et le run
  const brouillons = await svcSelect('demo_instances', {
    select: 'ville,status,created_at,vu:payload->_vuLe,run:payload->run',
    status: `in.(${STATUTS.join(',')})`,
  });
  const aReprendre = generationsSansPage(brouillons, maintenant);
  for (const { ville, phase, runId } of aReprendre) {
    const ok = await relayer(adresseDuRelais(origine, { phase, ville, relais: 1, essai: 0 }));
    console.log(`[demo-reprise] ${ville} : page partie, phase ${phase} ${ok ? 'relancee par le serveur' : 'impossible a relancer'}`);
    if (ok) await patchRun(runId, { error_message: `page quittee avant la phase ${phase}, generation poursuivie par le serveur` });
  }
  return aReprendre;
}

export default async () => {
  await reprendreLesGenerations();
};

export const config = { schedule: '* * * * *' };
