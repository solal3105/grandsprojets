/* ============================================================================
   BANC DU GÉNÉRATEUR DE /demo

   Rejoue le recensement d'une commune sur ce poste, sans rien écrire en base :
   la clé de service est retirée avant tout import, ce qui met le générateur
   dans sa voie locale (toutes les phases enchaînées dans le même processus,
   chaque état écrit dans le dossier, aucun espace créé). La rédaction des
   articles est sautée (DEMO_REPRISE_JUSQUA=coreMedia) : on mesure ce que le
   générateur trouve, place et illustre, pas ce qu'il écrit.

   Usage, dans un dépôt relié au site Netlify (pour la clé d'OpenAI) :
     npx netlify dev:exec node scripts/banc-demo.mjs <insee> <dossier>
   Puis le bilan seul, sans rien relancer :
     node scripts/banc-demo.mjs --bilan <dossier>
   ============================================================================ */

import fs from 'node:fs';
import path from 'node:path';

delete process.env.SUPABASE_SERVICE_ROLE_KEY;

const [premier, second] = process.argv.slice(2);

/* Le dernier état écrit par une phase : `coreMedia-3.json` passe après
   `coreMedia-2.json`, et coreMedia après coreGeo. */
function dernierEtat(dossier) {
  const ordre = ['coreSources', 'coreExplore', 'coreGeo', 'coreMedia', 'coreRedact'];
  const rang = (f) => {
    const [, phase, tour] = /^(core\w+?)(?:-(\d+))?\.json$/.exec(f) || [];
    return phase ? ordre.indexOf(phase) * 1000 + Number(tour || 0) : -1;
  };
  const fichiers = fs.readdirSync(dossier).filter((f) => rang(f) >= 0).sort((a, b) => rang(a) - rang(b));
  const dernier = fichiers.at(-1);
  return dernier ? { phase: dernier, etat: JSON.parse(fs.readFileSync(path.join(dossier, dernier), 'utf8')) } : null;
}

function bilan(dossier) {
  const recit = fs.existsSync(path.join(dossier, 'recit.jsonl'))
    ? fs.readFileSync(path.join(dossier, 'recit.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
    : [];
  const fin = dernierEtat(dossier);
  const etat = fin?.etat || {};
  const places = etat.located || [];
  const ecartes = recit.filter((e) => e.type === 'rejected' && e.kind === 'position').flatMap((e) => e.titles || []);
  const marches = recit.filter((e) => e.type === 'finding' && e.kind === 'boamp');
  const etapes = recit.filter((e) => e.type === 'step' && e.status !== 'start').map((e) => `${e.label} : ${e.detail}`);
  const duree = fs.existsSync(path.join(dossier, 'duree.txt')) ? fs.readFileSync(path.join(dossier, 'duree.txt'), 'utf8').trim() : '?';
  const lignes = [
    `== ${etat.commune?.nom || '?'} (${etat.commune?.code || '?'}) : ${places.length} projet(s) placé(s), dernier état ${fin?.phase || 'aucun'}, ${duree}`,
    `site bloqué : ${Boolean(etat.stats?.site_bloque)} · marchés : ${marches.length} · sources : ${etat.stats?.sources ?? '?'}`,
    ...etapes.map((e) => `  étape · ${e}`),
    ...places.map((p) => `  placé · ${p.title} | ${p.method || p.geo?.method || '?'} | ${/geopf|ign\.fr|vue-aerienne/i.test(p.coverSrc || '') ? 'vue aérienne' : (p.coverSrc ? 'image des sources' : 'sans image')} | ${(p.sources || []).length || 1} source(s)`),
    ...ecartes.map((t) => `  écarté · ${t}`),
    ...recit.filter((e) => e.type === 'error').map((e) => `  erreur · ${e.message}`),
  ];
  return lignes.join('\n');
}

if (premier === '--bilan') {
  console.log(bilan(second));
} else {
  const insee = String(premier || '').toUpperCase();
  const dossier = path.resolve(second || `banc-demo/${insee}`);
  if (!/^(?:\d{2}|2[AB])\d{3}$/.test(insee)) throw new Error('Code INSEE attendu');
  if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY absente : lancer par npx netlify dev:exec');
  fs.mkdirSync(dossier, { recursive: true });
  process.env.DEMO_ETATS_DIR = dossier;
  process.env.DEMO_REPRISE_JUSQUA ||= 'coreMedia';

  const { runSources } = await import('../netlify/functions/lib/demo/phases.mjs');
  const journal = fs.createWriteStream(path.join(dossier, 'recit.jsonl'));
  const send = (o) => journal.write(`${JSON.stringify(o)}\n`);
  const step = (id, status, label, detail = '') => send({ type: 'step', id, status, label, detail });
  const debut = Date.now();
  const runState = { id: null, startedAt: debut, debutInvocation: debut, closed: false, issue: {} };
  await runSources(send, step, insee, 'banc', runState);
  await new Promise((fin) => journal.end(fin));
  fs.writeFileSync(path.join(dossier, 'duree.txt'), `${Math.round((Date.now() - debut) / 1000)} s`);
  console.log(bilan(dossier));
}
