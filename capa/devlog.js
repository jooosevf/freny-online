// The versions of The Rise of Freny, from /devlog/rise.json. The 2D game has its own devlog, in arena.html.
const EN = document.documentElement.lang === 'en', caixa = document.getElementById('versoes');
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; return e; };
const diz = (o, k) => (EN && o.en) || o[k];
const foto = (src, alt) => Object.assign(new Image(), { loading: 'lazy', decoding: 'async', alt, src: '/' + src + '?v=3' });
function lista(titulo, linhas, classe) {
  const s = el('section', classe), ul = el('ul'); s.append(el('h3', '', titulo)); for (const l of linhas) ul.append(el('li', '', diz(l, 'texto'))); s.append(ul); return s;
}
function versao(v) {
  const a = el('article', 'edicao'), lado = el('header'), corpo = el('div', 'corpo'); a.id = 'v' + v.versao;
  const dia = new Date(v.data + 'T12:00:00'), t = el('time', '', dia.toLocaleDateString(EN ? 'en-US' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })); t.dateTime = v.data;
  lado.append(el('p', 'numero', v.versao), t); corpo.append(el('h2', '', diz(v, 'titulo')));
  if (v.modelos?.length) { const f = el('div', v.modelos.length % 4 ? 'modelos' : 'modelos quatro'); for (const m of v.modelos) { const g = el('figure'), n = diz(m, 'nome'); g.append(foto(m.img, EN ? n + ', the 3D model' : n + ', o modelo 3D'), el('figcaption', '', n)); f.append(g); } corpo.append(f); }
  corpo.append(lista(EN ? 'What came in' : 'O que entrou', v.mudancas));
  if (v.saiu?.length) corpo.append(lista(EN ? 'What went out' : 'O que saiu', v.saiu, 'saiu'));
  if (v.prints?.length) { const f = el('div', 'cenas'); for (const p of v.prints) { const g = el('figure'), n = diz(p, 'legenda'); g.append(foto(p.img, n), el('figcaption', '', n)); f.append(g); } corpo.append(f); }
  a.append(lado, corpo); return a;
}
fetch('/devlog/rise.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(d => caixa.replaceChildren(...d.versoes.filter(v => !v.proxima).map(versao)))
  .then(() => { if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); })
  .catch(() => caixa.replaceChildren(el('p', 'guia', EN ? "The devlog didn't load. Try again in a moment." : 'O devlog não carregou. Tente de novo daqui a pouco.')));
