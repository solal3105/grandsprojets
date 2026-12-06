/* Rejeu du générateur de démo, sans écrire dans la vraie base.
   node rejeu.mjs <chemin de demo-generate.mjs> <enregistrer|rejouer> <bande.json> <insee> <sortie.json> [schéma en direct...]
   - Supabase est une base en mémoire (jamais la vraie) ;
   - enregistrer : le reste du réseau est réel, chaque réponse est gardée dans la bande ;
   - rejouer : chaque réponse vient de la bande, réponse immédiate ; un appel à OpenAI dont
     le schéma est cité en direct part vraiment (mesure d'une étape changée).
   La sortie : les lignes écrites par table, les fichiers déposés, les appels manquants. */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const [code, mode, bandeChemin, insee, sortie, ...enDirect] = process.argv.slice(2);
if (!['enregistrer', 'rejouer'].includes(mode) || !insee || !sortie) { console.error('usage : rejeu.mjs code mode bande insee sortie [schemas en direct]'); process.exit(2); }
process.env.SUPABASE_SERVICE_ROLE_KEY = 'cle-factice-de-rejeu';
if (mode === 'rejouer') { process.env.OPENAI_API_KEY ||= 'sk-rejeu'; process.env.DEMO_OPENAI_KEY ||= process.env.OPENAI_API_KEY; }

const vraiFetch = globalThis.fetch;
const empreinte = (t) => createHash('sha256').update(t).digest('hex').slice(0, 20);
const bande = mode === 'rejouer' ? JSON.parse(fs.readFileSync(bandeChemin, 'utf8')) : {};
const lus = {};
const manquants = [];
const enDirectFaits = [];

/* ── La base en mémoire ── */
const tables = {};
const depots = [];
let prochainId = 1;
const maintenant = () => new Date().toISOString();
function filtres(params) {
  const f = [];
  for (const [col, v] of params) {
    if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(col)) continue;
    const m = /^(not\.)?(eq|neq|gt|gte|lt|lte|in|is|like|ilike)\.(.*)$/s.exec(v);
    if (!m) { f.push(() => true); continue; }
    const [, non, op, val] = m;
    const test = (row) => {
      const x = row[col];
      switch (op) {
        case 'eq': return String(x) === val;
        case 'neq': return String(x) !== val;
        case 'gt': return x > val; case 'gte': return x >= val;
        case 'lt': return x < val; case 'lte': return x <= val;
        case 'in': return val.replace(/^\(|\)$/g, '').split(',').map((s) => s.replace(/^"|"$/g, '')).includes(String(x));
        case 'is': return val === 'null' ? x == null : String(x) === val;
        default: return String(x ?? '').toLowerCase().includes(val.replace(/[%*]/g, '').toLowerCase());
      }
    };
    f.push(non ? (r) => !test(r) : test);
  }
  return (row) => f.every((t) => t(row));
}
const json = (corps, status = 200, en = {}) => new Response(corps === null ? null : JSON.stringify(corps), { status, headers: { 'content-type': 'application/json', ...en } });
async function base(url, opts) {
  const u = new URL(url);
  const methode = (opts.method || 'GET').toUpperCase();
  const prefer = String(new Headers(opts.headers || {}).get('prefer') || '');
  if (u.pathname.startsWith('/storage/')) {
    const octets = opts.body ? Buffer.from(opts.body instanceof ArrayBuffer || ArrayBuffer.isView(opts.body) ? opts.body : typeof opts.body === 'string' ? opts.body : await new Response(opts.body).arrayBuffer()) : Buffer.alloc(0);
    depots.push({ chemin: u.pathname.replace(/^\/storage\/v1\/object\//, ''), octets: octets.length, empreinte: empreinte(octets) });
    return json({ Key: u.pathname });
  }
  const m = /^\/rest\/v1\/([a-z_]+)$/.exec(u.pathname);
  if (!m) return json({ message: `chemin inconnu ${u.pathname}` }, 404);
  const t = (tables[m[1]] ||= []);
  const garde = filtres(u.searchParams);
  if (methode === 'GET' || methode === 'HEAD') {
    let rows = t.filter(garde);
    const ordre = u.searchParams.get('order');
    if (ordre) { const [col, sens] = ordre.split('.'); rows = [...rows].sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (sens === 'desc' ? -1 : 1)); }
    const total = rows.length;
    if (u.searchParams.get('limit')) rows = rows.slice(0, Number(u.searchParams.get('limit')));
    return json(methode === 'HEAD' ? null : rows, 200, { 'content-range': `0-${Math.max(0, rows.length - 1)}/${total}` });
  }
  const retour = prefer.includes('return=representation');
  if (methode === 'POST') {
    const corps = JSON.parse(opts.body);
    const lignes = Array.isArray(corps) ? corps : [corps];
    const conflit = u.searchParams.get('on_conflict')?.split(',');
    const faites = lignes.map((l) => {
      const deja = conflit && t.find((r) => conflit.every((c) => String(r[c]) === String(l[c])));
      if (deja) { if (prefer.includes('merge-duplicates')) Object.assign(deja, l, { updated_at: maintenant() }); return deja; }
      const r = { id: prochainId++, created_at: maintenant(), updated_at: maintenant(), ...l };
      t.push(r);
      return r;
    });
    return retour ? json(faites, 201) : json(null, 201);
  }
  if (methode === 'PATCH') {
    const corps = JSON.parse(opts.body);
    const rows = t.filter(garde);
    for (const r of rows) Object.assign(r, corps, { updated_at: maintenant() });
    return retour ? json(rows) : json(null, 204);
  }
  if (methode === 'DELETE') {
    const rows = t.filter(garde);
    tables[m[1]] = t.filter((r) => !rows.includes(r));
    return retour ? json(rows) : json(null, 204);
  }
  return json({ message: 'méthode' }, 405);
}

/* ── Le reste du réseau ── */
function cleDe(url, opts) {
  const corps = typeof opts.body === 'string' ? opts.body : opts.body ? '[corps binaire]' : '';
  return `${(opts.method || 'GET').toUpperCase()} ${url} ${empreinte(corps)}`;
}
function reponse(e) {
  const r = new Response(e.status === 204 || e.status === 304 ? null : Buffer.from(e.corps, 'base64'), { status: e.status, headers: e.entetes });
  Object.defineProperty(r, 'url', { value: e.url });
  Object.defineProperty(r, 'redirected', { value: e.redirected });
  return r;
}
globalThis.fetch = async (entree, opts = {}) => {
  const url = typeof entree === 'string' ? entree : entree.url ?? String(entree);
  if (entree instanceof Request) opts = { method: entree.method, headers: entree.headers, body: entree.body ? await entree.text() : undefined, ...opts };
  if (/\.supabase\.co\//.test(url)) return base(url, opts);
  const cle = cleDe(url, opts);
  if (mode === 'rejouer') {
    const schema = typeof opts.body === 'string' && url.includes('openai') ? (() => { try { return JSON.parse(opts.body).text?.format?.name; } catch { return null; } })() : null;
    if (schema && enDirect.includes(schema)) {
      const t0 = Date.now();
      const r = await vraiFetch(url, opts);
      enDirectFaits.push({ schema, ms: Date.now() - t0, status: r.status });
      return r;
    }
    const file = bande[cle];
    if (!file) { manquants.push(cle.slice(0, 200)); return reponse({ status: url.includes('openai') ? 400 : 404, corps: '', entetes: {}, url, redirected: false }); }
    const i = (lus[cle] = (lus[cle] ?? -1) + 1);
    return reponse(file[Math.min(i, file.length - 1)]);
  }
  const r = await vraiFetch(url, opts);
  const octets = Buffer.from(await r.arrayBuffer());
  const e = { status: r.status, entetes: Object.fromEntries([...r.headers].filter(([k]) => !['content-encoding', 'content-length', 'transfer-encoding'].includes(k))), corps: octets.toString('base64'), url: r.url, redirected: r.redirected };
  (bande[cle] ||= []).push(e);
  return reponse(e);
};

/* ── Le client : les phases enchaînées comme le fait l'écran ── */
const { default: handler } = await import(pathToFileURL(code).href);
const journal = [];
let adresse = `https://openprojets.com/api/demo-generate?commune=${insee}`;
let reprises = 0;
const t0 = Date.now();
for (let invocation = 1; invocation <= 80; invocation++) {
  const res = await handler(new Request(adresse), { ip: '127.0.0.1' });
  const texte = await res.text();
  const messages = texte.split('\n\n').filter((b) => b.startsWith('data: ')).map((b) => JSON.parse(b.slice(6)));
  const fin = messages.find((m) => m.type === 'done' || m.type === 'error' || m.type === 'phase');
  journal.push({ adresse: adresse.replace(/^.*\?/, ''), statut: res.status, fin: fin && { type: fin.type, next: fin.next, retryable: fin.retryable, message: fin.message, projectsCount: fin.projectsCount } });
  console.log(`[rejeu] invocation ${invocation} ${adresse.replace(/^.*\?/, '')} -> ${JSON.stringify(journal.at(-1).fin)}`);
  if (!fin || fin.type === 'done') break;
  if (fin.type === 'phase') { adresse = `https://openprojets.com/api/demo-generate?phase=${fin.next}&ville=${fin.ville}`; continue; }
  if (fin.type === 'error' && fin.retryable && reprises++ < 4) continue;
  break;
}
if (mode === 'enregistrer') fs.writeFileSync(bandeChemin, JSON.stringify(bande));

/* ── Ce qui compare : les lignes sans leurs horodatages ni durées ── */
const VOLATILES = /(_at|_ms|^ms|duree|duration|elapsed|tokens|cost|cout|_vuLe|startedAt|debut|^ip_hash)$/i;
const propre = (v) => (Array.isArray(v) ? v.map(propre) : v && typeof v === 'object'
  ? Object.fromEntries(Object.keys(v).sort().filter((k) => !VOLATILES.test(k)).map((k) => [k, propre(v[k])])) : v);
fs.writeFileSync(sortie, JSON.stringify({
  duree_s: Math.round((Date.now() - t0) / 1000), journal,
  tables: propre(Object.fromEntries(Object.entries(tables).map(([k, v]) => [k, v.map(({ id, ...r }) => r)]))),
  depots: depots.map((d) => d.chemin + ' ' + d.octets + ' ' + d.empreinte).sort(),
  manquants, enDirect: enDirectFaits,
}, null, 1));
console.log(`[rejeu] fini en ${Math.round((Date.now() - t0) / 1000)} s ; ${manquants.length} appel(s) absents de la bande ; sortie ${sortie}`);
process.exit(0);
