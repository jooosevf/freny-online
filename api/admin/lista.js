import { json } from '../_lib/http.js';
import { readAdmin } from '../_lib/admin-http.js';
import { countDocs, deleteDoc, listAll, listDocs } from '../_lib/admin-db.js';
import { COLLECTION, toCsv } from '../_lib/lista.js';

export const config = { runtime: 'edge' };

// admin.html's Lista de espera tab: {} is the total, the last 7 days and the 100 newest,
// { csv: true } everyone as a spreadsheet, { remove: id } takes one person out.
export default async function handler(request) {
  const req = await readAdmin(request);
  if (req.error) return req.error;
  const { csv, remove } = req.body;
  if (remove !== undefined) {
    if (!/^[0-9a-f]{64}$/.test(remove)) return json(400, { error: 'inscrito inválido' });
    await deleteDoc(COLLECTION + '/' + remove);
    return json(200, { ok: true });
  }
  if (csv) {
    const rows = await listAll(COLLECTION);
    rows.sort((a, b) => String(a.criadoEm).localeCompare(String(b.criadoEm)));
    return json(200, { csv: toCsv(rows) });
  }
  const [total, semana, novos] = await Promise.all([
    countDocs(COLLECTION),
    countDocs(COLLECTION, 'criadoEm', new Date(Date.now() - 7 * 24 * 3600 * 1000)),
    listDocs(COLLECTION, 'criadoEm', 100),
  ]);
  return json(200, { total, semana, novos });
}
