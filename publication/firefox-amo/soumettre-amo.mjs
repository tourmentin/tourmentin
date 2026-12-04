// Soumission listée à addons.mozilla.org par l'API v5 (JWT). Clés lues dans WEB_EXT_API_KEY / WEB_EXT_API_SECRET, jamais affichées.
// Usage : node soumettre-amo.mjs sonde | soumettre <paquet.zip> <sources.zip>
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
const B = 'https://addons.mozilla.org/api/v5';
const ID = 'tourmentin@tourmentin.fr';
const K = process.env.WEB_EXT_API_KEY, S = process.env.WEB_EXT_API_SECRET;
if (!K || !S) { console.error('clés absentes'); process.exit(1); }
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const t = Math.floor(Date.now() / 1000), h = b64({ alg: 'HS256', typ: 'JWT' }), p = b64({ iss: K, jti: randomUUID(), iat: t, exp: t + 240 });
  return `${h}.${p}.${createHmac('sha256', S).update(`${h}.${p}`).digest('base64url')}`;
}
async function api(method, chemin, corps, { form } = {}) {
  const headers = { Authorization: `JWT ${jwt()}`, Accept: 'application/json' };
  let body;
  if (form) body = form; else if (corps !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(corps); }
  const r = await fetch(B + chemin, { method, headers, body });
  const txt = await r.text(); let j; try { j = JSON.parse(txt); } catch { j = txt.slice(0, 600); }
  return { status: r.status, j };
}
const montre = (e, r) => console.log(`${e} -> HTTP ${r.status}`, typeof r.j === 'string' ? r.j : JSON.stringify(r.j).slice(0, 700));
const fichier = (chemin, type) => new Blob([readFileSync(chemin)], { type });
const meta = JSON.parse(readFileSync(new URL('./metadonnees.json', import.meta.url), 'utf8'));
const [cmd, paquet, sources] = process.argv.slice(2);

if (cmd === 'sonde') {
  const r = await api('GET', `/addons/addon/${encodeURIComponent(ID)}/?lang=fr`);
  montre('GET addon', r);
  if (r.status === 200) { const v = await api('GET', `/addons/addon/${encodeURIComponent(ID)}/versions/?filter=all_with_unlisted`); console.log('versions :', v.j.results.map((x)=>x.version+'/'+x.channel).join(' ')); }
  process.exit(0);
}
if (cmd === 'complement') {
  // Reprise des étapes politique et captures après un 429 (quota de l'API).
  const att = async (e, m, c, o, x) => { for (let i = 0; i < 5; i++) { const r = await api(m, c, o, x); if (r.status !== 429) return montre(e, r); if (i === 0) montre(e + ' (1er essai)', r); await new Promise((y) => setTimeout(y, 65000)); } console.log(e, 'abandon après 5 essais (429)'); };
  if (!process.env.SEULEMENT_CAPTURES) await att('PATCH politique', 'PATCH', `/addons/addon/${encodeURIComponent(ID)}/eula_policy/`, meta.eula_policy);
  const deja =(await api('GET', `/addons/addon/${encodeURIComponent(ID)}/?lang=fr`)).j.previews?.length ?? 0; const vis = new URL('../chrome-web-store/visuels/', import.meta.url); let pos = 1;
  for (const n of ['capture-1-site-officiel-1280x800.png', 'capture-2-alerte-n2-1280x800.png', 'capture-3-bandeau-connexion-1280x800.png']) {
    if (pos++ <= deja) continue;
    const f = new FormData(); f.set('image', fichier(new URL(n, vis), 'image/png'), n); f.set('position', String(pos - 1));
    await att('POST capture ' + n, 'POST', `/addons/addon/${encodeURIComponent(ID)}/previews/`, undefined, { form: f });
  }
  const r = await api('GET', `/addons/addon/${encodeURIComponent(ID)}/?lang=fr`);
  console.log('previews:', r.j.previews?.length, '| politique:', r.j.has_privacy_policy, '| version courante:', r.j.current_version?.version, r.j.current_version?.channel, r.j.current_version?.file?.status, '| statut:', r.j.status);
  process.exit(0);
}
if (cmd !== 'soumettre') { console.error('commande inconnue'); process.exit(1); }

// 1. téléversement du paquet, canal listé
let f = new FormData(); f.set('upload', fichier(paquet, 'application/zip'), basename(paquet)); f.set('channel', 'listed');
let r = await api('POST', '/addons/upload/', undefined, { form: f }); montre('POST upload', r);
if (r.status >= 300) process.exit(2);
const uuid = r.j.uuid;
for (let i = 0; i < 40 && !r.j.processed; i++) { await new Promise((x) => setTimeout(x, 3000)); r = await api('GET', `/addons/upload/${uuid}/`); }
console.log('validation :', r.j.valid ? 'valide' : 'NON VALIDE', JSON.stringify(r.j.validation ?? {}).slice(0, 1500));
if (!r.j.valid) process.exit(3);

// 2. fiche : création ou ajout de version
const existe = await api('GET', `/addons/addon/${encodeURIComponent(ID)}/`); montre('GET addon', existe);
const version = { upload: uuid, custom_license: meta.version.custom_license, approval_notes: meta.version.approval_notes, release_notes: meta.version.release_notes, compatibility: ['firefox', 'android'] };
let versionId;
if (existe.status === 404) {
  r = await api('POST', '/addons/addon/', { ...meta.addon, version }); montre('POST addon (création)', r);
  if (r.status >= 300) process.exit(4);
  versionId = r.j.current_version?.id ?? r.j.latest_unlisted_version?.id;
} else if (existe.status === 200) {
  r = await api('PATCH', `/addons/addon/${encodeURIComponent(ID)}/`, { ...meta.addon, slug: undefined }); montre('PATCH addon', r);
  if (r.status >= 300) process.exit(4);
  r = await api('POST', `/addons/addon/${encodeURIComponent(ID)}/versions/`, version); montre('POST version', r);
  if (r.status >= 300) process.exit(5);
  versionId = r.j.id;
} else process.exit(4);
console.log('version id :', versionId);

// 3. sources
f = new FormData(); f.set('source', fichier(sources, 'application/zip'), basename(sources));
r = await api('PATCH', `/addons/addon/${encodeURIComponent(ID)}/versions/${versionId}/`, undefined, { form: f }); montre('PATCH sources', r);
// 4. politique de confidentialité
r = await api('PATCH', `/addons/addon/${encodeURIComponent(ID)}/eula_policy/`, meta.eula_policy); montre('PATCH politique', r);
// 5. captures
// Une fiche existante garde ses captures : seules les manquantes sont envoyées (sinon chaque version les doublait).
const vis = new URL('../chrome-web-store/visuels/', import.meta.url);
const dejaEnLigne = (await api('GET', `/addons/addon/${encodeURIComponent(ID)}/?lang=fr`)).j.previews?.length ?? 0;
let pos = 1;
for (const n of ['capture-1-site-officiel-1280x800.png', 'capture-2-alerte-n2-1280x800.png', 'capture-3-bandeau-connexion-1280x800.png']) {
  if (pos <= dejaEnLigne) { console.log('capture déjà en ligne :', n); pos++; continue; }
  f = new FormData(); f.set('image', fichier(new URL(n, vis), 'image/png'), n); f.set('position', String(pos++));
  r = await api('POST', `/addons/addon/${encodeURIComponent(ID)}/previews/`, undefined, { form: f }); montre('POST capture ' + n, r);
}
r = await api('GET', `/addons/addon/${encodeURIComponent(ID)}/?lang=fr`); montre('état final', r);
