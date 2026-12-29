// The waiting list (/join in English, /lista in Portuguese): who wants an e-mail when the Steam
// page opens and when the game comes out. These are personal data: only the server reads and
// writes inscritos/ (no Firestore rule opens it), and only what the page asks for is kept.
import { sha256Hex } from './crypto.js';

export const COLLECTION = 'inscritos';
export const MAX_EMAIL = 254;
export const MAX_NAME = 60;

const text = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();

// { error: 'spam' | 'email' } or { value: { email, idioma, nome?, video? }, leave }
export function readSignup(body) {
  body = body || {};
  if (body.site) return { error: 'spam' }; // the hidden field only bots fill in
  const email = text(body.email).toLowerCase();
  if (email.length > MAX_EMAIL || !/^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\.]{2,}$/.test(email)) return { error: 'email' };
  const value = { email, idioma: body.idioma === 'pt' ? 'pt' : 'en' };
  const nome = text(body.nome).slice(0, MAX_NAME);
  if (nome) value.nome = nome;
  const video = text(body.video).toLowerCase();
  if (/^[a-z0-9-]{1,40}$/.test(video)) value.video = video;
  return { value, leave: body.sair === true };
}

// one document per address, so signing up twice counts once
export const idOf = (email) => sha256Hex('lista|' + email);

// a cell that starts with = + - @ would run as a formula in Excel or Sheets
function cell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
export function toCsv(rows) {
  const cols = ['email', 'nome', 'idioma', 'video', 'criadoEm'];
  return [cols, ...rows.map((r) => cols.map((c) => r[c]))].map((l) => l.map(cell).join(',')).join('\r\n');
}
