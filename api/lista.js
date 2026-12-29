import { json, slowDown, CORS } from './_lib/http.js';
import { createDoc, deleteDoc, hasAdminDb } from './_lib/admin-db.js';
import { check, clientIp } from './_lib/rate-limit.js';
import { COLLECTION, idOf, readSignup } from './_lib/lista.js';

export const config = { runtime: 'edge' };

// POST /api/lista { email, nome?, idioma, video? } joins the list; { email, sair: true } leaves it.
// The answer is the same whether the address was on the list or not, so nobody can use it to find
// out who signed up. The address never goes to the log.
export default async function handler(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (request.method !== 'POST') return json(405, { error: 'use POST' });
  if (!hasAdminDb()) return json(503, { error: 'FIREBASE_SERVICE_ACCOUNT não configurada' });
  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'JSON inválido' });
  }
  const read = readSignup(body);
  if (read.error === 'spam') return json(200, { ok: true });
  if (read.error) return json(400, { error: read.error });
  const wait = check('lista', 'ip', clientIp(request));
  if (wait) return slowDown(wait);
  try {
    const id = await idOf(read.value.email);
    if (read.leave) await deleteDoc(COLLECTION + '/' + id);
    else await createDoc(COLLECTION, id, { ...read.value, criadoEm: new Date() });
  } catch (e) {
    console.log('lista failed: ' + e.message);
    return json(502, { error: 'não deu para salvar agora' });
  }
  return json(200, { ok: true });
}
